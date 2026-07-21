// routes/tasks/tasks.js
import { Router } from 'express';
import multer from 'multer';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// POST /api/tasks — admin only
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const {
    project_id, task_name, description, start_date, due_date,
    priority, status, is_repeating, repeat_end_date, assignee_ids,
  } = req.body;

  if (!task_name || !start_date || !due_date) {
    return res.status(400).json({ error: 'Task name, start date, and due date are required' });
  }
  if (!Array.isArray(assignee_ids) || assignee_ids.length === 0) {
    return res.status(400).json({ error: 'At least one assignee is required' });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO tasks (project_id, task_name, description, start_date, due_date, priority, status, is_repeating)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [project_id || null, task_name, description || null, start_date, due_date, priority || 'medium', status || 'pending', !!is_repeating]
    );
    const mainTaskId = result.insertId;

    for (const empId of assignee_ids) {
      await pool.query('INSERT INTO task_assignees (task_id, employee_id) VALUES (?, ?)', [mainTaskId, empId]);
    }

    if (is_repeating && repeat_end_date) {
      let cursor = start_date;
      let dayCount = 0;
      while (cursor < repeat_end_date && dayCount < 90) {
        cursor = addDays(cursor, 1);
        dayCount++;

        const [childResult] = await pool.query(
          `INSERT INTO tasks (project_id, task_name, description, start_date, due_date, priority, status, is_repeating, repeat_parent_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, TRUE, ?)`,
          [project_id || null, task_name, description || null, cursor, cursor, priority || 'medium', 'pending', mainTaskId]
        );
        for (const empId of assignee_ids) {
          await pool.query('INSERT INTO task_assignees (task_id, employee_id) VALUES (?, ?)', [childResult.insertId, empId]);
        }
      }
    }

    res.status(201).json({ message: 'Task created successfully', task_id: mainTaskId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// GET /api/tasks — admin only, with optional filters
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { project_id, status, priority, employee_id, start_date, end_date } = req.query;

  let sql = `
    SELECT t.*, GROUP_CONCAT(DISTINCT e.first_name SEPARATOR ', ') AS assignee_names
    FROM tasks t
    LEFT JOIN task_assignees ta ON ta.task_id = t.id
    LEFT JOIN employees e ON e.id = ta.employee_id
    WHERE 1=1
  `;
  const params = [];

  if (project_id) { sql += ' AND t.project_id = ?'; params.push(project_id); }
  if (status) { sql += ' AND t.status = ?'; params.push(status); }
  if (priority) { sql += ' AND t.priority = ?'; params.push(priority); }
  if (start_date) { sql += ' AND t.start_date >= ?'; params.push(start_date); }
  if (end_date) { sql += ' AND t.due_date <= ?'; params.push(end_date); }
  if (employee_id) { sql += ' AND ta.employee_id = ?'; params.push(employee_id); }

  sql += ' GROUP BY t.id ORDER BY t.start_date DESC';

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET /api/tasks/me — logged-in employee's own tasks
router.get('/me', verifyToken, async (req, res) => {
  const { employee_id, role } = req.user;
  const { project_id } = req.query;

  if (role === 'admin') {
    return res.status(400).json({ error: 'Admin accounts have no assigned tasks — use GET /tasks instead' });
  }

  let sql = `
    SELECT t.* FROM tasks t
    JOIN task_assignees ta ON ta.task_id = t.id
    WHERE ta.employee_id = ?
  `;
  const params = [employee_id];

  if (project_id) { sql += ' AND t.project_id = ?'; params.push(project_id); }
  sql += ' ORDER BY t.start_date DESC';

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch your tasks' });
  }
});

// GET /api/tasks/:id — full details
router.get('/:id', verifyToken, async (req, res) => {
  const { id } = req.params;

  try {
    const [taskRows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [id]);
    if (taskRows.length === 0) return res.status(404).json({ error: 'Task not found' });

    const [assignees] = await pool.query(
      `SELECT e.id, e.first_name, e.last_name FROM task_assignees ta
       JOIN employees e ON e.id = ta.employee_id WHERE ta.task_id = ?`,
      [id]
    );
    const [files] = await pool.query('SELECT id, file_name, file_path FROM task_files WHERE task_id = ?', [id]);

    res.json({ ...taskRows[0], assignees, files });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch task details' });
  }
});

// PUT /api/tasks/:id — admin only
router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { task_name, description, start_date, due_date, priority, status, project_id, assignee_ids } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE tasks SET task_name = ?, description = ?, start_date = ?, due_date = ?, priority = ?, status = ?, project_id = ?
       WHERE id = ?`,
      [task_name, description || null, start_date, due_date, priority, status, project_id || null, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });

    if (Array.isArray(assignee_ids)) {
      await pool.query('DELETE FROM task_assignees WHERE task_id = ?', [id]);
      for (const empId of assignee_ids) {
        await pool.query('INSERT INTO task_assignees (task_id, employee_id) VALUES (?, ?)', [id, empId]);
      }
    }

    res.json({ message: 'Task updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id — admin only
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// POST /api/tasks/:id/files — admin only, upload a file
router.post('/:id/files', verifyToken, requireRole('admin'), upload.single('file'), async (req, res) => {
  const { id } = req.params;
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  try {
    await pool.query(
      'INSERT INTO task_files (task_id, file_name, file_path) VALUES (?, ?, ?)',
      [id, req.file.originalname, req.file.path]
    );
    res.status(201).json({ message: 'File uploaded successfully', file_name: req.file.originalname });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to upload file' });
  }
});

export default router;
