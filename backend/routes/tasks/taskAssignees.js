import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';
import { findIdByCode } from './projectHelpers.js';

const router = Router();

async function taskId(code, conn = pool) {
  return findIdByCode('tasks', code, conn);
}

// GET /api/tasks/:taskCode/assignees - list every employee currently assigned to a task
router.get('/:taskCode/assignees', verifyToken, async (req, res) => {
  try {
    const id = await taskId(req.params.taskCode);
    if (!id) return res.status(404).json({ error: 'Task not found' });
    const [assignees] = await pool.query(
      `SELECT e.unique_code, CONCAT(e.first_name,' ',e.last_name) AS name
       FROM task_assignees ta JOIN employees e ON e.id = ta.employee_id
       WHERE ta.task_id = ? ORDER BY name`,
      [id]
    );
    res.json({ assignees });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch assignees' }); }
});

// PUT /api/tasks/:taskCode/assignees - replace the full assignee set for a task
// body: { employee_codes: string[] }  (first code becomes the primary owner_id, kept for backward compatibility)
router.put('/:taskCode/assignees', verifyToken, requireRole('admin'), async (req, res) => {
  const { employee_codes } = req.body;
  if (!Array.isArray(employee_codes)) return res.status(400).json({ error: 'employee_codes must be an array' });

  const conn = await pool.getConnection();
  try {
    const id = await taskId(req.params.taskCode, conn);
    if (!id) return res.status(404).json({ error: 'Task not found' });

    const uniqueCodes = [...new Set(employee_codes)];
    let employeeIds = [];
    if (uniqueCodes.length) {
      const [rows] = await conn.query(
        `SELECT id, unique_code FROM employees WHERE unique_code IN (${uniqueCodes.map(() => '?').join(',')})`,
        uniqueCodes
      );
      if (rows.length !== uniqueCodes.length) return res.status(400).json({ error: 'One or more employees not found' });
      employeeIds = rows.map((r) => r.id);
    }

    await conn.beginTransaction();
    await conn.query('DELETE FROM task_assignees WHERE task_id=?', [id]);
    if (employeeIds.length) {
      await conn.query(
        `INSERT INTO task_assignees (task_id, employee_id) VALUES ${employeeIds.map(() => '(?,?)').join(',')}`,
        employeeIds.flatMap((empId) => [id, empId])
      );
    }
    // Keep the single owner_id column in sync so existing project-scoped task views still show a primary assignee.
    await conn.query('UPDATE tasks SET owner_id=? WHERE id=?', [employeeIds[0] ?? null, id]);
    await conn.commit();

    const [assignees] = await pool.query(
      `SELECT e.unique_code, CONCAT(e.first_name,' ',e.last_name) AS name
       FROM task_assignees ta JOIN employees e ON e.id = ta.employee_id
       WHERE ta.task_id = ? ORDER BY name`,
      [id]
    );
    res.json({ message: 'Task assignees updated successfully', assignees });
  } catch (err) {
    await conn.rollback(); console.error(err); res.status(500).json({ error: 'Failed to update assignees' });
  } finally { conn.release(); }
});

export default router;
