// routes/tasks/dashboard.js
// Menu: PROJECT -> DASHBOARD TAB
// Mount at: /api/projects/:projectId/dashboard
import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

// --------------------------------------------------------------
// GET /api/projects/:projectId/dashboard
// Returns what the dashboard widgets need: task_status (pie),
// overdue_work_items (tasks only), team_status (table)
// --------------------------------------------------------------
router.get('/', verifyToken, async (req, res) => {
  const projectId = req.projectId;
  const today = new Date().toISOString().slice(0, 10);

  try {
    // 1) Task Status pie — count of tasks per status
    const [taskStatusRows] = await pool.query(
      `SELECT status, COUNT(*) AS count FROM tasks WHERE project_id = ? GROUP BY status`,
      [projectId]
    );

    // 2) Overdue Work Items — tasks past due_date and not closed
    const [overdueTasks] = await pool.query(
      `SELECT t.id, t.task_name, t.due_date, CONCAT(e.first_name, ' ', e.last_name) AS owner_name
       FROM tasks t LEFT JOIN employees e ON e.id = t.owner_id
       WHERE t.project_id = ? AND t.due_date < ? AND t.status != 'closed'
       ORDER BY t.due_date ASC`,
      [projectId, today]
    );

    // 3) Team Status — per user: overdue / today's / all-open tasks
    const [teamStatus] = await pool.query(
      `SELECT
         e.id AS employee_id,
         CONCAT(e.first_name, ' ', e.last_name) AS user_name,
         (SELECT COUNT(DISTINCT t.id) FROM tasks t JOIN task_assignees ta ON ta.task_id = t.id WHERE ta.employee_id = e.id AND t.project_id = ? AND t.due_date < ? AND t.status != 'closed') AS tasks_overdue,
         (SELECT COUNT(DISTINCT t.id) FROM tasks t JOIN task_assignees ta ON ta.task_id = t.id WHERE ta.employee_id = e.id AND t.project_id = ? AND t.due_date = ?) AS tasks_today,
         (SELECT COUNT(DISTINCT t.id) FROM tasks t JOIN task_assignees ta ON ta.task_id = t.id WHERE ta.employee_id = e.id AND t.project_id = ? AND t.status != 'closed') AS tasks_all_open
       FROM project_users pu
       JOIN employees e ON e.id = pu.employee_id
       WHERE pu.project_id = ?
       ORDER BY user_name ASC`,
      [projectId, today, projectId, today, projectId, projectId]
    );

    res.json({
      task_status: taskStatusRows,
      overdue_work_items: {
        tasks: overdueTasks,
        total: overdueTasks.length,
      },
      team_status: teamStatus,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load project dashboard' });
  }
});

export default router;
