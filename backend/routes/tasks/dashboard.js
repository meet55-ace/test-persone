// routes/tasks/dashboard.js
// Menu: PROJECT -> DASHBOARD TAB
// Mount at: /api/projects/:projectId/dashboard
import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

// --------------------------------------------------------------
// GET /api/projects/:projectId/dashboard
// Returns everything the 4 dashboard widgets need in one call:
//   task_status (pie), overdue_work_items, team_status (table), issues_status
// --------------------------------------------------------------
router.get('/', verifyToken, async (req, res) => {
  const { projectId } = req.params;
  const today = new Date().toISOString().slice(0, 10);

  try {
    // 1) Task Status pie — count of tasks per status
    const [taskStatusRows] = await pool.query(
      `SELECT status, COUNT(*) AS count FROM tasks WHERE project_id = ? GROUP BY status`,
      [projectId]
    );

    // 2) Overdue Work Items — tasks past due_date and not completed/closed
    const [overdueTasks] = await pool.query(
      `SELECT t.id, t.task_name, t.due_date, CONCAT(e.first_name, ' ', e.last_name) AS owner_name
       FROM tasks t LEFT JOIN employees e ON e.id = t.owner_id
       WHERE t.project_id = ? AND t.due_date < ? AND t.status NOT IN ('completed', 'closed')
       ORDER BY t.due_date ASC`,
      [projectId, today]
    );
    const [overdueIssues] = await pool.query(
      `SELECT id, title FROM issues WHERE project_id = ? AND status != 'closed'`,
      [projectId]
    );

    // 3) Team Status — per user: overdue / today's / all-open tasks & issues
    const [teamStatus] = await pool.query(
      `SELECT
         e.id AS employee_id,
         CONCAT(e.first_name, ' ', e.last_name) AS user_name,
         (SELECT COUNT(*) FROM tasks t WHERE t.owner_id = e.id AND t.project_id = ? AND t.due_date < ? AND t.status NOT IN ('completed','closed')) AS tasks_overdue,
         (SELECT COUNT(*) FROM tasks t WHERE t.owner_id = e.id AND t.project_id = ? AND t.due_date = ?) AS tasks_today,
         (SELECT COUNT(*) FROM tasks t WHERE t.owner_id = e.id AND t.project_id = ? AND t.status NOT IN ('completed','closed')) AS tasks_all_open,
         (SELECT COUNT(*) FROM issues i WHERE i.assigned_to = e.id AND i.project_id = ? AND i.status != 'closed') AS issues_overdue,
         0 AS issues_today,
         (SELECT COUNT(*) FROM issues i WHERE i.assigned_to = e.id AND i.project_id = ? AND i.status != 'closed') AS issues_all_open
       FROM project_users pu
       JOIN employees e ON e.id = pu.employee_id
       WHERE pu.project_id = ?
       ORDER BY user_name ASC`,
      [projectId, today, projectId, today, projectId, projectId, projectId]
    );

    // 4) Issues Status pie
    const [issueStatusRows] = await pool.query(
      `SELECT status, COUNT(*) AS count FROM issues WHERE project_id = ? GROUP BY status`,
      [projectId]
    );

    res.json({
      task_status: taskStatusRows,
      overdue_work_items: {
        tasks: overdueTasks,
        issues: overdueIssues,
        total: overdueTasks.length + overdueIssues.length,
      },
      team_status: teamStatus,
      issues_status: issueStatusRows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load project dashboard' });
  }
});

export default router;
