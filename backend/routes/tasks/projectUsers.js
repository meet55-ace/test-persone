import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';
import { findEmployeeId } from './projectHelpers.js';

const router = Router({ mergeParams: true });

router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.unique_code AS employee_code, CONCAT(e.first_name, ' ', e.last_name) AS user_name,
              u.email AS email_id, u.role, pu.project_role, pu.portal_role
       FROM project_users pu
       JOIN employees e ON e.id = pu.employee_id
       LEFT JOIN user u ON u.user_code = e.unique_code
       WHERE pu.project_id = ?
       ORDER BY user_name`,
      [req.projectId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch project users' });
  }
});

router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  let { employee_codes, employee_code, project_role = 'Employee', portal_role = 'Employee' } = req.body;
  if (!employee_codes && employee_code) {
    employee_codes = [employee_code];
  }
  if (!Array.isArray(employee_codes) || !employee_codes.length) {
    return res.status(400).json({ error: 'employee_code or employee_codes (array) is required' });
  }

  try {
    for (const code of employee_codes) {
      const id = await findEmployeeId(code);
      if (!id) return res.status(400).json({ error: `Employee not found: ${code}` });
      await pool.query(
        'INSERT IGNORE INTO project_users (project_id, employee_id, project_role, portal_role) VALUES (?, ?, ?, ?)',
        [req.projectId, id, project_role, portal_role]
      );
    }
    res.status(201).json({ message: 'User(s) added to project successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add users to project' });
  }
});

router.put('/:employeeCode', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const id = await findEmployeeId(req.params.employeeCode);
    if (!id) return res.status(404).json({ error: 'Employee not found' });
    const [r] = await pool.query(
      'UPDATE project_users SET project_role = ?, portal_role = ? WHERE project_id = ? AND employee_id = ?',
      [req.body.project_role, req.body.portal_role, req.projectId, id]
    );
    if (!r.affectedRows) return res.status(404).json({ error: 'User is not part of this project' });
    res.json({ message: 'Project user role updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update project user' });
  }
});

router.delete('/:employeeCode', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const id = await findEmployeeId(req.params.employeeCode);
    const [r] = await pool.query(
      'DELETE FROM project_users WHERE project_id = ? AND employee_id = ?',
      [req.projectId, id]
    );
    if (!r.affectedRows) return res.status(404).json({ error: 'User is not part of this project' });
    res.json({ message: 'User removed from project successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to remove user from project' });
  }
});

export default router;
