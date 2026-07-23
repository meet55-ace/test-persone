// routes/tasks/taskLists.js
// Menu: PROJECT -> TASKS TAB -> "Add Task List"
// Mount at: /api/projects/:projectId/task-lists
import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

// GET /api/projects/:projectId/task-lists
router.get('/', verifyToken, async (req, res) => {
  const { projectId } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT tl.*,
         (SELECT COUNT(*) FROM tasks t WHERE t.task_list_id = tl.id) AS tasks_total,
         (SELECT COUNT(*) FROM tasks t WHERE t.task_list_id = tl.id AND t.status = 'completed') AS tasks_completed
       FROM task_lists tl
       WHERE tl.project_id = ?
       ORDER BY tl.sort_order ASC, tl.id ASC`,
      [projectId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch task lists' });
  }
});

// POST /api/projects/:projectId/task-lists — admin only — "Add Task List"
// body: { name }
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { projectId } = req.params;
  const { name } = req.body;

  if (!name) return res.status(400).json({ error: 'Task list name is required' });

  try {
    const [[{ maxOrder }]] = await pool.query(
      'SELECT COALESCE(MAX(sort_order), -1) AS maxOrder FROM task_lists WHERE project_id = ?',
      [projectId]
    );
    const [result] = await pool.query(
      'INSERT INTO task_lists (project_id, name, sort_order) VALUES (?, ?, ?)',
      [projectId, name, maxOrder + 1]
    );
    res.status(201).json({ message: 'Task list created successfully', task_list: { id: result.insertId, name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create task list' });
  }
});

// PUT /api/projects/:projectId/task-lists/:id — admin only — rename / reorder / mark as completed-list
// body: { name?, sort_order?, is_completed_list? }
router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { name, sort_order, is_completed_list } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE task_lists SET
         name = COALESCE(?, name),
         sort_order = COALESCE(?, sort_order),
         is_completed_list = COALESCE(?, is_completed_list)
       WHERE id = ?`,
      [name ?? null, sort_order ?? null, is_completed_list ?? null, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Task list not found' });
    res.json({ message: 'Task list updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update task list' });
  }
});

// DELETE /api/projects/:projectId/task-lists/:id — admin only
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM task_lists WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Task list not found' });
    res.json({ message: 'Task list deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete task list' });
  }
});

export default router;
