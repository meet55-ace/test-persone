// routes/tasks/phases.js
// Menu: PROJECT -> PHASES TAB
// Mount at: /api/projects/:projectId/phases
import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

// GET /api/projects/:projectId/phases
router.get('/', verifyToken, async (req, res) => {
  const { projectId } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT ph.*,
         (SELECT COUNT(*) FROM tasks t WHERE t.project_id = ph.project_id) AS tasks_total
       FROM phases ph WHERE ph.project_id = ? ORDER BY ph.start_date ASC`,
      [projectId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch phases' });
  }
});

// POST /api/projects/:projectId/phases — admin only
// body: { phase_name*, start_date, end_date, status }
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { projectId } = req.params;
  const { phase_name, start_date, end_date, status } = req.body;

  if (!phase_name) return res.status(400).json({ error: 'Phase name is required' });

  try {
    const [result] = await pool.query(
      `INSERT INTO phases (project_id, phase_name, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?)`,
      [projectId, phase_name, start_date || null, end_date || null, status || 'not_started']
    );
    res.status(201).json({ message: 'Phase created successfully', phase_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create phase' });
  }
});

// PUT /api/projects/:projectId/phases/:id — admin only
router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { phase_name, start_date, end_date, status } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE phases SET phase_name = ?, start_date = ?, end_date = ?, status = ? WHERE id = ?`,
      [phase_name, start_date || null, end_date || null, status, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Phase not found' });
    res.json({ message: 'Phase updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update phase' });
  }
});

// DELETE /api/projects/:projectId/phases/:id — admin only
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM phases WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Phase not found' });
    res.json({ message: 'Phase deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete phase' });
  }
});

export default router;
