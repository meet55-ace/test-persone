// routes/tasks/projects.js
// Menu: PROJECTS (list view + Active/Deactivated tabs)
import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router();

function genProjectCode(id) {
  return `GR-${id}`;
}

// --------------------------------------------------------------
// POST /api/projects — admin only — Create Project
// body: { name*, description, owner_id, start_date, end_date }
// --------------------------------------------------------------
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { name, description, owner_id, start_date, end_date } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO projects (project_code, name, description, owner_id, start_date, end_date, status)
       VALUES ('TEMP', ?, ?, ?, ?, ?, 'active')`,
      [name, description || null, owner_id || null, start_date || null, end_date || null]
    );
    const projectId = result.insertId;
    const projectCode = genProjectCode(projectId);
    await conn.query('UPDATE projects SET project_code = ? WHERE id = ?', [projectCode, projectId]);

    // every project gets a default task list to hold tasks
    await conn.query(
      `INSERT INTO task_lists (project_id, name, sort_order) VALUES (?, 'General', 0)`,
      [projectId]
    );

    // owner is automatically added as a project user
    if (owner_id) {
      await conn.query(
        `INSERT INTO project_users (project_id, employee_id, project_role, portal_role)
         VALUES (?, ?, 'Project Owner', 'Portal Owner')`,
        [projectId, owner_id]
      );
    }

    await conn.commit();
    res.status(201).json({
      message: 'Project created successfully',
      project: { id: projectId, project_code: projectCode, name, description, owner_id, start_date, end_date, status: 'active' },
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create project' });
  } finally {
    conn.release();
  }
});

// --------------------------------------------------------------
// GET /api/projects
// All Projects
// Active:       /api/projects?status=active
// Deactivated:  /api/projects?status=deactivated
// --------------------------------------------------------------
router.get('/', verifyToken, async (req, res) => {
  try {
    const { status } = req.query;

    let sql = `
      SELECT
        p.id,
        p.project_code,
        p.name AS project_name,
        CONCAT(e.first_name, ' ', e.last_name) AS owner_name,
        p.start_date,
        p.end_date,
        p.status,

        (
          SELECT COUNT(*)
          FROM project_users pu
          WHERE pu.project_id = p.id
        ) AS users_count,

        (
          SELECT COUNT(*)
          FROM tasks t
          WHERE t.project_id = p.id
        ) AS tasks_total,

        (
          SELECT COUNT(*)
          FROM tasks t
          WHERE t.project_id = p.id
          AND t.status = 'completed'
        ) AS tasks_completed

      FROM projects p
      LEFT JOIN employees e ON e.id = p.owner_id
    `;

    const params = [];

    if (status) {
      sql += ` WHERE p.status = ?`;
      params.push(normalizeStatusInput(status));
    }

    sql += ` ORDER BY p.id DESC`;

    const [rows] = await pool.query(sql, params);

    const data = rows.map((r) => ({
      id: r.id,
      project_code: r.project_code,
      project_name: r.project_name,
      owner_name: r.owner_name || '',
      users: r.users_count,
      tasks: {
        total: r.tasks_total,
        completed: r.tasks_completed,
        percent_complete:
          r.tasks_total > 0
            ? Math.round((r.tasks_completed * 100) / r.tasks_total)
            : 0,
      },
      start_date: r.start_date,
      end_date: r.end_date,
      status: normalizeStatusOutput(r.status),
    }));

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// --------------------------------------------------------------
// GET /api/projects/:id — single project header
// --------------------------------------------------------------
router.get('/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  try {
    const projectId = await findProjectId(id);
    if (!projectId) return res.status(404).json({ error: 'Project not found' });

    const [rows] = await pool.query(
      `SELECT p.*, CONCAT(e.first_name, ' ', e.last_name) AS owner_name
       FROM projects p LEFT JOIN employees e ON e.id = p.owner_id
       WHERE p.id = ?`,
      [projectId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Project not found' });

    const project = rows[0];
    project.status = normalizeStatusOutput(project.status);
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// --------------------------------------------------------------
// PUT /api/projects/:id — admin only — Edit Project
// --------------------------------------------------------------
router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { name, description, owner_id, start_date, end_date } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  try {
    const projectId = await findProjectId(id);
    if (!projectId) return res.status(404).json({ error: 'Project not found' });

    const [result] = await pool.query(
      `UPDATE projects SET name = ?, description = ?, owner_id = ?, start_date = ?, end_date = ? WHERE id = ?`,
      [name, description || null, owner_id || null, start_date || null, end_date || null, projectId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Project not found' });
    res.json({ message: 'Project updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// --------------------------------------------------------------
// PATCH /api/projects/:id/status — admin only — Activate / Deactivate
// body: { status: 'active' | 'deactivated' | 'inactive' }
// --------------------------------------------------------------
router.patch('/:id/status', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const dbStatus = normalizeStatusInput(req.body.status);

  if (!['active', 'deactivated'].includes(dbStatus)) {
    return res.status(400).json({ error: "status must be 'active', 'deactivated', or 'inactive'" });
  }

  try {
    const projectId = await findProjectId(id);
    if (!projectId) return res.status(404).json({ error: 'Project not found' });

    const [result] = await pool.query('UPDATE projects SET status = ? WHERE id = ?', [dbStatus, projectId]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Project not found' });
    res.json({ message: `Project ${dbStatus === 'active' ? 'activated' : 'deactivated'} successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update project status' });
  }
});

// --------------------------------------------------------------
// DELETE /api/projects/:id — admin only
// --------------------------------------------------------------
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    const projectId = await findProjectId(id);
    if (!projectId) return res.status(404).json({ error: 'Project not found' });

    const [result] = await pool.query('DELETE FROM projects WHERE id = ?', [projectId]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Project not found' });
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

export default router;
