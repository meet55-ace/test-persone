import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';
import { findEmployeeId, makeUniqueCode, projectStatuses } from './projectHelpers.js';

const router = Router();

router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  let { name, description, owner_code, assignee_codes, start_date, end_date } = req.body;
  if (!name) return res.status(400).json({ error: 'Project name is required' });
  
  if (Array.isArray(assignee_codes) && assignee_codes.length > 0) {
    if (!owner_code) owner_code = assignee_codes[0];
  } else if (owner_code) {
    assignee_codes = [owner_code];
  }

  const conn = await pool.getConnection();
  try {
    const ownerId = owner_code ? await findEmployeeId(owner_code, conn) : null;
    if (owner_code && !ownerId) return res.status(400).json({ error: 'Owner not found' });
    await conn.beginTransaction();
    const uniqueCode = makeUniqueCode();
    const [result] = await conn.query(
      `INSERT INTO projects (unique_code, name, description, owner_id, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      [uniqueCode, name, description || null, ownerId, start_date || null, end_date || null]
    );
    const listCode = makeUniqueCode();
    await conn.query(
      'INSERT INTO task_lists (unique_code, project_id, name, sort_order) VALUES (?, ?, \'General\', 0)',
      [listCode, result.insertId]
    );

    if (Array.isArray(assignee_codes)) {
      for (const code of assignee_codes) {
        const empId = await findEmployeeId(code, conn);
        if (empId) {
          const role = code === owner_code ? 'Project Owner' : 'Employee';
          const portalRole = code === owner_code ? 'Portal Owner' : 'Employee';
          await conn.query(
            "INSERT IGNORE INTO project_users (project_id, employee_id, project_role, portal_role) VALUES (?, ?, ?, ?)",
            [result.insertId, empId, role, portalRole]
          );
        }
      }
    }

    await conn.commit();
    // Send email notification to project members
    if (Array.isArray(assignee_codes) && assignee_codes.length > 0) {
      try {
        const { notifyProjectUserAdded } = await import('./projectUsers.js'); // wait, import from helper instead
      } catch (e) {}
      try {
        const { notifyProjectUserAdded } = await import('../../helpers/emailNotifications.js');
        notifyProjectUserAdded(uniqueCode, assignee_codes);
      } catch (e) {
        console.error('Email notification failed:', e);
      }
    }
    res.status(201).json({ message: 'Project created successfully', project: { unique_code: uniqueCode, name, description: description || null, owner_code: owner_code || null, start_date: start_date || null, end_date: end_date || null, status: 'active' } });
  } catch (err) {
    await conn.rollback(); console.error(err); res.status(500).json({ error: 'Failed to create project' });
  } finally { conn.release(); }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    const params = [];
    let where = '';
    if (req.user.role === 'client') {
      where = 'WHERE (p.client_id = ? OR p.id IN (SELECT pc.project_id FROM project_clients pc WHERE pc.client_id = ?))';
      params.push(req.user.client_id, req.user.client_id);
      if (req.query.status) {
        where += ' AND p.status = ?';
        params.push(req.query.status);
      }
    } else if ((req.user.user_type === 'user' || req.user.role === 'employee') && req.user.role !== 'pm' && req.user.role !== 'project_manager') {
      where = 'WHERE p.id IN (SELECT pu.project_id FROM project_users pu WHERE pu.employee_id = (SELECT id FROM employees WHERE unique_code = ?))';
      params.push(req.user.user_code);
      if (req.query.status) {
        where += ' AND p.status = ?';
        params.push(req.query.status);
      }
    } else {
      if (req.query.status) {
        where = 'WHERE p.status = ?';
        params.push(req.query.status);
      }
    }

    const isClient = req.user.role === 'client';
    const clientIdEscaped = isClient ? pool.escape(req.user.client_id) : null;
    const tasksTotalQuery = isClient 
      ? `(SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.client_id = ${clientIdEscaped} AND t.status != 'closed')` 
      : `(SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status != 'closed')`;
      
    const tasksCompletedQuery = isClient 
      ? `(SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.client_id = ${clientIdEscaped} AND t.status = 'closed')` 
      : `(SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'closed')`;

    const [rows] = await pool.query(`SELECT p.unique_code, p.project_code, p.name AS project_name, p.description, p.start_date, p.end_date, p.status,
      e.unique_code AS owner_code, CONCAT(e.first_name, ' ', e.last_name) AS owner_name,
      (SELECT COUNT(*) FROM project_users pu WHERE pu.project_id = p.id) AS users_count,
      ${tasksTotalQuery} AS tasks_total,
      ${tasksCompletedQuery} AS tasks_completed
      FROM projects p LEFT JOIN employees e ON e.id = p.owner_id ${where} ORDER BY p.id DESC`, params);
    res.json(rows.map((r) => ({ ...r, users: r.users_count, tasks: { total: r.tasks_total, completed: r.tasks_completed, percent_complete: r.tasks_total ? Math.round(r.tasks_completed * 100 / r.tasks_total) : 0 } })));
  } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch projects' }); }
});

router.get('/:projectCode', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT p.id, p.unique_code, p.name, p.description, p.start_date, p.end_date, p.status, p.client_id,
      e.unique_code AS owner_code, CONCAT(e.first_name, ' ', e.last_name) AS owner_name FROM projects p LEFT JOIN employees e ON e.id = p.owner_id WHERE p.unique_code = ?`, [req.params.projectCode]);
    if (!rows.length) return res.status(404).json({ error: 'Project not found' });
    
    // Auth check for client: prevent cross-client access
    if (req.user.role === 'client' && rows[0].client_id !== req.user.client_id) {
      return res.status(403).json({ error: 'Forbidden: You do not have access to this project' });
    }
    
    const project = rows[0];

    // Fetch task counts
    const [taskCounts] = await pool.query(
      `SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS completed FROM tasks WHERE project_id = ?`,
      [project.id]
    );
    const totalTasks = taskCounts[0]?.total || 0;
    const completedTasks = taskCounts[0]?.completed || 0;
    
    // 1. Fetch project-level documents
    const [projectDocs] = await pool.query(
      `SELECT d.unique_code, d.file_name, d.file_path, d.uploaded_at,
              e.unique_code AS uploaded_by_code, CONCAT(e.first_name, ' ', e.last_name) AS uploaded_by_name
       FROM project_documents d
       LEFT JOIN employees e ON e.id = d.uploaded_by
       WHERE d.project_id = ?
       ORDER BY d.uploaded_at DESC`,
      [project.id]
    );

    // 2. Fetch all task-level documents/files in this project
    const [taskFiles] = await pool.query(
      `SELECT tf.unique_code, tf.file_name, tf.file_path, tf.uploaded_at,
              t.unique_code AS task_unique_code, t.task_name
       FROM task_files tf
       JOIN tasks t ON t.id = tf.task_id
       WHERE t.project_id = ?
       ORDER BY tf.uploaded_at DESC`,
      [project.id]
    );

    delete project.id;
    res.json({ 
      ...project, 
      tasks: {
        total: Number(totalTasks),
        completed: Number(completedTasks),
        percent_complete: totalTasks ? Math.round(completedTasks * 100 / totalTasks) : 0
      },
      documents: projectDocs,
      task_documents: taskFiles
    });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch project' }); }
});

router.put('/:projectCode', verifyToken, requireRole('admin'), async (req, res) => {
  let { name, description, owner_code, assignee_codes, start_date, end_date } = req.body;
  if (!name) return res.status(400).json({ error: 'Project name is required' });

  if (Array.isArray(assignee_codes) && assignee_codes.length > 0) {
    if (!owner_code) owner_code = assignee_codes[0];
  } else if (owner_code) {
    assignee_codes = [owner_code];
  }

  try {
    const ownerId = owner_code ? await findEmployeeId(owner_code) : null;
    if (owner_code && !ownerId) return res.status(400).json({ error: 'Owner not found' });
    const [result] = await pool.query('UPDATE projects SET name=?, description=?, owner_id=?, start_date=?, end_date=? WHERE unique_code=?', [name, description || null, ownerId, start_date || null, end_date || null, req.params.projectCode]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Project not found' });

    if (Array.isArray(assignee_codes)) {
      const [pRows] = await pool.query('SELECT id FROM projects WHERE unique_code=?', [req.params.projectCode]);
      if (pRows.length > 0) {
        const projectId = pRows[0].id;
        for (const code of assignee_codes) {
          const empId = await findEmployeeId(code);
          if (empId) {
            const role = code === owner_code ? 'Project Owner' : 'Employee';
            const portalRole = code === owner_code ? 'Portal Owner' : 'Employee';
            await pool.query(
              "INSERT IGNORE INTO project_users (project_id, employee_id, project_role, portal_role) VALUES (?, ?, ?, ?)",
              [projectId, empId, role, portalRole]
            );
          }
        }
      }
    }

    res.json({ message: 'Project updated successfully' });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to update project' }); }
});

router.patch('/:projectCode/status', verifyToken, requireRole('admin'), async (req, res) => {
  const { status } = req.body;
  if (!projectStatuses.has(status)) return res.status(400).json({ error: "status must be 'active', 'deactivated', or 'completed'" });
  try { const [r] = await pool.query('UPDATE projects SET status=? WHERE unique_code=?', [status, req.params.projectCode]); if (!r.affectedRows) return res.status(404).json({ error: 'Project not found' }); res.json({ message: 'Project status updated successfully' }); } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to update project status' }); }
});

router.delete('/:projectCode', verifyToken, requireRole('admin'), async (req, res) => {
  try { const [r] = await pool.query('DELETE FROM projects WHERE unique_code=?', [req.params.projectCode]); if (!r.affectedRows) return res.status(404).json({ error: 'Project not found' }); res.json({ message: 'Project deleted successfully' }); } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to delete project' }); }
});

export default router;
