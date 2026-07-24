// routes/tasks/allTasks.js
// Menu: TASKS (top-level menu, NOT project-scoped)
// Mount at: /api/tasks  (GET only — list view for the global Tasks menu)
//
// This is intentionally a SEPARATE file from tasks.js's project-scoped list,
// because reusing the same router for both /projects/:projectId/tasks AND
// /tasks caused req.params.projectId to be undefined on the global route,
// breaking the query. This file has no projectId dependency at all.
import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router();

// GET /api/tasks — admin only, ALL projects' tasks together
// Default: only "open" status tasks (matches "By default Open tasks show thase" requirement)
// query: ?status=open|in_progress|completed|closed  (pass ?status=all to see everything)
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { status = 'open', priority, owner_id, project_id } = req.query;

  let sql = `
    SELECT
      t.id, t.task_name, t.project_id, p.name AS project_name,
      t.task_list_id, tl.name AS task_list_name,
      t.start_date, t.due_date, t.priority, t.status, t.percent_complete,
      CONCAT(e.first_name, ' ', e.last_name) AS owner_name,
      GROUP_CONCAT(DISTINCT tg.tag_name SEPARATOR ', ') AS tags
    FROM tasks t
    LEFT JOIN projects p ON p.id = t.project_id
    LEFT JOIN task_lists tl ON tl.id = t.task_list_id
    LEFT JOIN employees e ON e.id = t.owner_id
    LEFT JOIN task_tags tt ON tt.task_id = t.id
    LEFT JOIN tags tg ON tg.id = tt.tag_id
    WHERE 1=1
  `;
  const params = [];

  if (status !== 'all') { sql += ' AND t.status = ?'; params.push(status); }
  if (priority) { sql += ' AND t.priority = ?'; params.push(priority); }
  if (owner_id) { sql += ' AND t.owner_id = ?'; params.push(owner_id); }
  if (project_id) { sql += ' AND t.project_id = ?'; params.push(project_id); }

  sql += ' GROUP BY t.id ORDER BY t.due_date ASC';

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

export default router;
