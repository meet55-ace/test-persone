import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';
import { findEmployeeId } from './projectHelpers.js';

const router = Router({ mergeParams: true });

router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.unique_code AS employee_code,
              CONCAT(e.first_name, ' ', e.last_name) AS full_name,
              CONCAT(e.first_name, ' ', e.last_name) AS user_name,
              COALESCE(NULLIF(u.user_name, ''), NULLIF(e.user_name, ''), LOWER(CONCAT(e.first_name, e.last_name))) AS username,
              COALESCE(NULLIF(u.email, ''), NULLIF(e.email, ''), LOWER(CONCAT(e.first_name, '.', e.last_name, '@gmail.com'))) AS email_id,
              u.role AS user_role,
              e.role AS emp_role,
              pu.project_role,
              pu.portal_role
       FROM project_users pu
       JOIN employees e ON e.id = pu.employee_id
       LEFT JOIN user u ON u.user_code = e.unique_code
       WHERE pu.project_id = ?
       ORDER BY full_name`,
      [req.projectId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch project users' });
  }
});

router.post('/', verifyToken, requireRole('admin', 'pm'), async (req, res) => {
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
        `INSERT INTO project_users (project_id, employee_id, project_role, portal_role)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE project_role = VALUES(project_role), portal_role = VALUES(portal_role)`,
        [req.projectId, id, project_role, portal_role]
      );

      const isPm = project_role === 'Project Manager' || project_role === 'pm';
      if (isPm) {
        await pool.query('UPDATE employees SET role = ? WHERE id = ?', ['pm', id]);
        await pool.query('UPDATE user SET role = ? WHERE user_code = ?', ['pm', code]);
      }
    }
    // Send email notification
    try {
      const { notifyProjectUserAdded } = await import('../../helpers/emailNotifications.js');
      notifyProjectUserAdded(req.params.projectCode, employee_codes);
    } catch (e) {
      console.error('Email notification failed:', e);
    }
    res.status(201).json({ message: 'User(s) added to project successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add users to project' });
  }
});

router.put('/:employeeCode', verifyToken, requireRole('admin', 'pm'), async (req, res) => {
  try {
    const id = await findEmployeeId(req.params.employeeCode);
    if (!id) return res.status(404).json({ error: 'Employee not found' });
    const { project_role, portal_role } = req.body;
    const [r] = await pool.query(
      'UPDATE project_users SET project_role = ?, portal_role = ? WHERE project_id = ? AND employee_id = ?',
      [project_role, portal_role, req.projectId, id]
    );

    const isPm = project_role === 'Project Manager' || project_role === 'pm';
    if (isPm) {
      await pool.query('UPDATE employees SET role = ? WHERE id = ?', ['pm', id]);
      await pool.query('UPDATE user SET role = ? WHERE user_code = ?', ['pm', req.params.employeeCode]);
    }

    if (!r.affectedRows) return res.status(404).json({ error: 'User is not part of this project' });
    res.json({ message: 'Project user role updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update project user' });
  }
});

router.delete('/:employeeCode', verifyToken, requireRole('admin', 'pm'), async (req, res) => {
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
