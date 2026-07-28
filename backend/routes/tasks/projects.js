import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';
import { findEmployeeId, makeUniqueCode, projectStatuses } from './projectHelpers.js';

const router = Router();

router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { name, description, owner_code, start_date, end_date } = req.body;
  if (!name) return res.status(400).json({ error: 'Project name is required' });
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
    const [list] = await conn.query(
      'INSERT INTO task_lists (unique_code, project_id, name, sort_order) VALUES (?, ?, \'General\', 0)',
      [listCode, result.insertId]
    );
    if (ownerId) await conn.query(
      "INSERT INTO project_users (project_id, employee_id, project_role, portal_role) VALUES (?, ?, 'Project Owner', 'Portal Owner')",
      [result.insertId, ownerId]
    );
    await conn.commit();
    res.status(201).json({ message: 'Project created successfully', project: { unique_code: uniqueCode, name, description: description || null, owner_code: owner_code || null, start_date: start_date || null, end_date: end_date || null, status: 'active' } });
  } catch (err) {
    await conn.rollback(); console.error(err); res.status(500).json({ error: 'Failed to create project' });
  } finally { conn.release(); }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    const params = []; let where = '';
    if (req.query.status) { where = 'WHERE p.status = ?'; params.push(req.query.status); }
    const [rows] = await pool.query(`SELECT p.unique_code, p.name AS project_name, p.description, p.start_date, p.end_date, p.status,
      e.unique_code AS owner_code, CONCAT(e.first_name, ' ', e.last_name) AS owner_name,
      (SELECT COUNT(*) FROM project_users pu WHERE pu.project_id = p.id) AS users_count,
      (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS tasks_total,
      (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'completed') AS tasks_completed
      FROM projects p LEFT JOIN employees e ON e.id = p.owner_id ${where} ORDER BY p.id DESC`, params);
    res.json(rows.map((r) => ({ ...r, users: r.users_count, tasks: { total: r.tasks_total, completed: r.tasks_completed, percent_complete: r.tasks_total ? Math.round(r.tasks_completed * 100 / r.tasks_total) : 0 } })));
  } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch projects' }); }
});

router.get('/:projectCode', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT p.unique_code, p.name, p.description, p.start_date, p.end_date, p.status,
      e.unique_code AS owner_code, CONCAT(e.first_name, ' ', e.last_name) AS owner_name FROM projects p LEFT JOIN employees e ON e.id = p.owner_id WHERE p.unique_code = ?`, [req.params.projectCode]);
    if (!rows.length) return res.status(404).json({ error: 'Project not found' });
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch project' }); }
});

router.put('/:projectCode', verifyToken, requireRole('admin'), async (req, res) => {
  const { name, description, owner_code, start_date, end_date } = req.body;
  if (!name) return res.status(400).json({ error: 'Project name is required' });
  try {
    const ownerId = owner_code ? await findEmployeeId(owner_code) : null;
    if (owner_code && !ownerId) return res.status(400).json({ error: 'Owner not found' });
    const [result] = await pool.query('UPDATE projects SET name=?, description=?, owner_id=?, start_date=?, end_date=? WHERE unique_code=?', [name, description || null, ownerId, start_date || null, end_date || null, req.params.projectCode]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Project not found' });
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
