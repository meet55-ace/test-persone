// routes/tasks/tasks.js
// Menu: PROJECT -> TASKS TAB (list + "Add Task" modal)
// Mount at: /api/projects/:projectId/tasks  AND  /api/tasks/:id (direct task-level ops)
import { Router } from 'express';
import multer from 'multer';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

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

async function attachTags(conn, taskId, tagNames, projectId) {
  if (!Array.isArray(tagNames) || tagNames.length === 0) return;
  for (const tagName of tagNames) {
    const [existing] = await conn.query(
      'SELECT id FROM tags WHERE project_id = ? AND tag_name = ?',
      [projectId, tagName]
    );
    let tagId;
    if (existing.length > 0) {
      tagId = existing[0].id;
    } else {
      const [inserted] = await conn.query(
        'INSERT INTO tags (project_id, tag_name) VALUES (?, ?)',
        [projectId, tagName]
      );
      tagId = inserted.insertId;
    }
    await conn.query('INSERT IGNORE INTO task_tags (task_id, tag_id) VALUES (?, ?)', [taskId, tagId]);
  }
}

// --------------------------------------------------------------
// POST /api/projects/:projectId/tasks — admin only — "Add Task" modal
// body: {
//   task_name*, description, task_list_id, owner_id,
//   start_date, due_date, priority, tags: ['bug','urgent'],
//   reminder, is_repeating, repeat_end_date
// }
// --------------------------------------------------------------
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { projectId } = req.params;
  const {
    task_name, description, task_list_id, owner_id,
    start_date, due_date, priority, tags,
    reminder, is_repeating, repeat_end_date,
  } = req.body;

  if (!task_name) {
    return res.status(400).json({ error: 'Task name is required' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO tasks
         (project_id, task_list_id, task_name, description, owner_id, start_date, due_date,
          priority, status, is_repeating, repeat_end_date, reminder)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?)`,
      [
        projectId, task_list_id || null, task_name, description || null, owner_id || null,
        start_date || null, due_date || null, priority || 'none',
        !!is_repeating, repeat_end_date || null, reminder || null,
      ]
    );
    const mainTaskId = result.insertId;

    if (owner_id) {
      await conn.query('INSERT IGNORE INTO task_assignees (task_id, employee_id) VALUES (?, ?)', [mainTaskId, owner_id]);
    }
    await attachTags(conn, mainTaskId, tags, projectId);

    // repeating task -> generate child tasks day by day up to repeat_end_date (max 90 days safety cap)
    if (is_repeating && repeat_end_date && start_date) {
      let cursor = start_date;
      let dayCount = 0;
      while (cursor < repeat_end_date && dayCount < 90) {
        cursor = addDays(cursor, 1);
        dayCount++;
        const [childResult] = await conn.query(
          `INSERT INTO tasks
             (project_id, task_list_id, task_name, description, owner_id, start_date, due_date,
              priority, status, is_repeating, repeat_parent_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', TRUE, ?)`,
          [projectId, task_list_id || null, task_name, description || null, owner_id || null, cursor, cursor, priority || 'none', mainTaskId]
        );
        if (owner_id) {
          await conn.query('INSERT IGNORE INTO task_assignees (task_id, employee_id) VALUES (?, ?)', [childResult.insertId, owner_id]);
        }
      }
    }

    await conn.commit();
    res.status(201).json({ message: 'Task created successfully', task_id: mainTaskId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create task' });
  } finally {
    conn.release();
  }
});

// --------------------------------------------------------------
// GET /api/projects/:projectId/tasks — Tasks tab list, grouped by Task List
// query: ?status=open|in_progress|completed|closed  (default: all open, i.e. "All Open" view)
// --------------------------------------------------------------
router.get('/', verifyToken, async (req, res) => {
  const { projectId } = req.params;
  const { status, priority, owner_id } = req.query;

  let sql = `
    SELECT
      t.id, t.task_name, t.task_list_id, tl.name AS task_list_name,
      t.start_date, t.due_date, t.priority, t.status, t.percent_complete,
      CONCAT(e.first_name, ' ', e.last_name) AS owner_name,
      GROUP_CONCAT(DISTINCT tg.tag_name SEPARATOR ', ') AS tags
    FROM tasks t
    LEFT JOIN task_lists tl ON tl.id = t.task_list_id
    LEFT JOIN employees e ON e.id = t.owner_id
    LEFT JOIN task_tags tt ON tt.task_id = t.id
    LEFT JOIN tags tg ON tg.id = tt.tag_id
    WHERE t.project_id = ?
  `;
  const params = [projectId];

  if (status) { sql += ' AND t.status = ?'; params.push(status); }
  if (priority) { sql += ' AND t.priority = ?'; params.push(priority); }
  if (owner_id) { sql += ' AND t.owner_id = ?'; params.push(owner_id); }

  sql += ' GROUP BY t.id ORDER BY tl.sort_order ASC, t.start_date ASC';

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// --------------------------------------------------------------
// GET /api/tasks/me — logged-in employee's own tasks across all projects
// --------------------------------------------------------------
router.get('/me', verifyToken, async (req, res) => {
  const { employee_id, role } = req.user;
  const { project_id } = req.query;

  if (role === 'admin') {
    return res.status(400).json({ error: 'Admin accounts have no assigned tasks — use GET /api/projects/:projectId/tasks instead' });
  }

  let sql = `
    SELECT t.*, p.name AS project_name FROM tasks t
    LEFT JOIN projects p ON p.id = t.project_id
    WHERE t.owner_id = ?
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

// --------------------------------------------------------------
// GET /api/tasks/:id — full task details (opens the task detail panel)
// --------------------------------------------------------------
router.get('/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [taskRows] = await pool.query(
      `SELECT t.*, CONCAT(e.first_name, ' ', e.last_name) AS owner_name
       FROM tasks t LEFT JOIN employees e ON e.id = t.owner_id
       WHERE t.id = ?`,
      [id]
    );
    if (taskRows.length === 0) return res.status(404).json({ error: 'Task not found' });

    const [tags] = await pool.query(
      `SELECT tg.id, tg.tag_name FROM task_tags tt JOIN tags tg ON tg.id = tt.tag_id WHERE tt.task_id = ?`,
      [id]
    );
    const [files] = await pool.query('SELECT id, file_name, file_path FROM task_files WHERE task_id = ?', [id]);

    res.json({ ...taskRows[0], tags, files });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch task details' });
  }
});

// --------------------------------------------------------------
// PUT /api/tasks/:id — admin only — edit task
// --------------------------------------------------------------
router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const {
    task_name, description, task_list_id, owner_id, start_date, due_date,
    priority, status, percent_complete, reminder, tags,
  } = req.body;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `UPDATE tasks SET
         task_name = ?, description = ?, task_list_id = ?, owner_id = ?,
         start_date = ?, due_date = ?, priority = ?, status = ?, percent_complete = ?, reminder = ?
       WHERE id = ?`,
      [
        task_name, description || null, task_list_id || null, owner_id || null,
        start_date || null, due_date || null, priority, status,
        percent_complete ?? 0, reminder || null, id,
      ]
    );
    if (result.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Task not found' });
    }

    if (owner_id) {
      await conn.query('INSERT IGNORE INTO task_assignees (task_id, employee_id) VALUES (?, ?)', [id, owner_id]);
    }

    if (Array.isArray(tags)) {
      await conn.query('DELETE FROM task_tags WHERE task_id = ?', [id]);
      const [[{ project_id }]] = await conn.query('SELECT project_id FROM tasks WHERE id = ?', [id]);
      await attachTags(conn, id, tags, project_id);
    }

    await conn.commit();
    res.json({ message: 'Task updated successfully' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to update task' });
  } finally {
    conn.release();
  }
});

// --------------------------------------------------------------
// PATCH /api/tasks/:id/status — quick status change (drag-drop / checkbox tick)
// body: { status: 'open'|'in_progress'|'completed'|'closed' }
// --------------------------------------------------------------
router.patch('/:id/status', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['open', 'in_progress', 'completed', 'closed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  try {
    const percent = status === 'completed' || status === 'closed' ? 100 : undefined;
    const sql = percent !== undefined
      ? 'UPDATE tasks SET status = ?, percent_complete = ? WHERE id = ?'
      : 'UPDATE tasks SET status = ? WHERE id = ?';
    const params = percent !== undefined ? [status, percent, id] : [status, id];

    const [result] = await pool.query(sql, params);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task status updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update task status' });
  }
});

// --------------------------------------------------------------
// DELETE /api/tasks/:id — admin only
// --------------------------------------------------------------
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

// --------------------------------------------------------------
// POST /api/tasks/:id/files — admin only — attach a file ("Drop files or add attachments here…")
// --------------------------------------------------------------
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

// --------------------------------------------------------------
// DELETE /api/tasks/:id/files/:fileId — admin only
// --------------------------------------------------------------
router.delete('/:id/files/:fileId', verifyToken, requireRole('admin'), async (req, res) => {
  const { fileId } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM task_files WHERE id = ?', [fileId]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'File not found' });
    res.json({ message: 'File removed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to remove file' });
  }
});

export default router;
