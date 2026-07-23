// routes/tasks/tags.js
// Menu: powers the "Tags" dropdown on the Add Task modal (autocomplete + create-new)
// Mount at: /api/projects/:projectId/tags
import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

// GET /api/projects/:projectId/tags — list all tags for the autocomplete dropdown
router.get('/', verifyToken, async (req, res) => {
  const { projectId } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT id, tag_name, color FROM tags WHERE project_id = ? ORDER BY tag_name ASC',
      [projectId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tags' });
  }
});

// POST /api/projects/:projectId/tags — admin only — create a new tag ("Enter a tag name")
// body: { tag_name*, color }
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { projectId } = req.params;
  const { tag_name, color } = req.body;

  if (!tag_name) return res.status(400).json({ error: 'Tag name is required' });

  try {
    const [result] = await pool.query(
      'INSERT INTO tags (project_id, tag_name, color) VALUES (?, ?, ?)',
      [projectId, tag_name, color || null]
    );
    res.status(201).json({ message: 'Tag created successfully', tag: { id: result.insertId, tag_name, color } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'This tag already exists for the project' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to create tag' });
  }
});

// DELETE /api/projects/:projectId/tags/:id — admin only
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM tags WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Tag not found' });
    res.json({ message: 'Tag deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete tag' });
  }
});

export default router;
