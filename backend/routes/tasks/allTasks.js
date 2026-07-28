import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';
import { findEmployeeId, findIdByCode } from './projectHelpers.js';
const router = Router();
const statuses = new Set(['open', 'pending', 'in_progress', 'completed', 'closed', 'all']);
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { status = 'open', priority, owner_code, project_unique_code } = req.query;
  if (!statuses.has(status)) return res.status(400).json({ error: 'Invalid task status' });
  try {
    let sql = `SELECT t.unique_code,t.task_name,p.unique_code AS project_unique_code,p.name AS project_name,tl.unique_code AS task_list_unique_code,tl.name AS task_list_name,t.start_date,t.due_date,t.priority,t.status,t.percent_complete,e.unique_code AS owner_unique_code,CONCAT(e.first_name,' ',e.last_name) AS owner_name FROM tasks t LEFT JOIN projects p ON p.id=t.project_id LEFT JOIN task_lists tl ON tl.id=t.task_list_id LEFT JOIN employees e ON e.id=t.owner_id WHERE 1=1`;
    const params = [];
    if (status !== 'all') { sql += ' AND t.status=?'; params.push(status); }
    if (priority) { sql += ' AND t.priority=?'; params.push(priority); }
    if (owner_code) { const id = await findEmployeeId(owner_code); if (!id) return res.json([]); sql += ' AND t.owner_id=?'; params.push(id); }
    if (project_unique_code) { const id = await findIdByCode('projects', project_unique_code); if (!id) return res.json([]); sql += ' AND t.project_id=?'; params.push(id); }
    const [rows] = await pool.query(`${sql} ORDER BY t.due_date ASC`, params); res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch tasks' }); }
});
export default router;
