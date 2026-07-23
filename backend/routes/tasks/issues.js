// routes/tasks/issues.js
// Menu: PROJECT -> ISSUES (feeds the "Issues" column on Projects list + Issues Status widget)
// Mount at: /api/projects/:projectId/issues
import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

// GET /api/projects/:projectId/issues
router.get('/', verifyToken, async (req, res) => {
  const { projectId } = req.params;
  const { status, severity } = req.query;

  let sql = `
    SELECT i.*,
      CONCAT(r.first_name, ' ', r.last_name) AS reported_by_name,
      CONCAT(a.first_name, ' ', a.last_name) AS assigned_to_name
    FROM issues i
    LEFT JOIN employees r ON r.id = i.reported_by
    LEFT JOIN employees a ON a.id = i.assigned_to
    WHERE i.project_id = ?
  `;
  const params = [projectId];
  if (status) { sql += ' AND i.status = ?'; params.push(status); }
  if (severity) { sql += ' AND i.severity = ?'; params.push(severity); }
  sql += ' ORDER BY i.created_at DESC';

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch issues' });
  }
});

// POST /api/projects/:projectId/issues — admin only
// body: { title*, description, severity, assigned_to }
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { projectId } = req.params;
  const { employee_id } = req.user;
  const { title, description, severity, assigned_to } = req.body;

  if (!title) return res.status(400).json({ error: 'Issue title is required' });

  try {
    const [result] = await pool.query(
      `INSERT INTO issues (project_id, title, description, severity, reported_by, assigned_to)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [projectId, title, description || null, severity || 'medium', employee_id || null, assigned_to || null]
    );
    res.status(201).json({ message: 'Issue created successfully', issue_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create issue' });
  }
});

// PUT /api/projects/:projectId/issues/:id — admin only
router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { title, description, severity, status, assigned_to } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE issues SET title = ?, description = ?, severity = ?, status = ?, assigned_to = ? WHERE id = ?`,
      [title, description || null, severity, status, assigned_to || null, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Issue not found' });
    res.json({ message: 'Issue updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update issue' });
  }
});

// DELETE /api/projects/:projectId/issues/:id — admin only
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM issues WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Issue not found' });
    res.json({ message: 'Issue deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete issue' });
  }
});

export default router;
