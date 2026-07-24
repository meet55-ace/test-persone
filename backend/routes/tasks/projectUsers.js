// routes/tasks/projectUsers.js
// Menu: PROJECT -> USERS TAB
// Mount at: /api/projects/:projectId/users
import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

// --------------------------------------------------------------
// GET /api/projects/:projectId/users
// Columns: User Name, Email ID, Role, Project Role, Portal Role
// NOTE: `role` (admin/employee) lives on the `users` table, not `employees` —
// so we join through users via employee_id to get it correctly.
// --------------------------------------------------------------
router.get('/', verifyToken, async (req, res) => {
  const { projectId } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT
         pu.id AS project_user_id,
         e.id AS employee_id,
         CONCAT(e.first_name, ' ', e.last_name) AS user_name,
         u.email AS email_id,
         u.role AS role,
         pu.project_role,
         pu.portal_role
       FROM project_users pu
       JOIN employees e ON e.id = pu.employee_id
       LEFT JOIN users u ON u.employee_id = e.id
       WHERE pu.project_id = ?
       ORDER BY (pu.project_role = 'Project Owner') DESC, user_name ASC`,
      [projectId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch project users' });
  }
});

// --------------------------------------------------------------
// POST /api/projects/:projectId/users — admin only — "Add Users" button
// body: { employee_ids: [1,2,3], project_role?: 'Employee', portal_role?: 'Employee' }
// --------------------------------------------------------------
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { projectId } = req.params;
  const { employee_ids, project_role = 'Employee', portal_role = 'Employee' } = req.body;

  if (!Array.isArray(employee_ids) || employee_ids.length === 0) {
    return res.status(400).json({ error: 'employee_ids (array) is required' });
  }

  try {
    for (const empId of employee_ids) {
      await pool.query(
        `INSERT IGNORE INTO project_users (project_id, employee_id, project_role, portal_role)
         VALUES (?, ?, ?, ?)`,
        [projectId, empId, project_role, portal_role]
      );
    }
    res.status(201).json({ message: 'User(s) added to project successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add users to project' });
  }
});

// --------------------------------------------------------------
// PUT /api/projects/:projectId/users/:employeeId — admin only
// --------------------------------------------------------------
router.put('/:employeeId', verifyToken, requireRole('admin'), async (req, res) => {
  const { projectId, employeeId } = req.params;
  const { project_role, portal_role } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE project_users SET project_role = ?, portal_role = ? WHERE project_id = ? AND employee_id = ?`,
      [project_role, portal_role, projectId, employeeId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User is not part of this project' });
    res.json({ message: 'Project user role updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update project user' });
  }
});

// --------------------------------------------------------------
// DELETE /api/projects/:projectId/users/:employeeId — admin only
// --------------------------------------------------------------
router.delete('/:employeeId', verifyToken, requireRole('admin'), async (req, res) => {
  const { projectId, employeeId } = req.params;
  try {
    const [result] = await pool.query(
      'DELETE FROM project_users WHERE project_id = ? AND employee_id = ?',
      [projectId, employeeId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User is not part of this project' });
    res.json({ message: 'User removed from project successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to remove user from project' });
  }
});

export default router;
