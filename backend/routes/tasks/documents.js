// routes/tasks/documents.js
// Menu: PROJECT -> DOCUMENTS TAB
// Mount at: /api/projects/:projectId/documents
import { Router } from 'express';
import multer from 'multer';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/documents/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

// GET /api/projects/:projectId/documents
router.get('/', verifyToken, async (req, res) => {
  const { projectId } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT d.*, CONCAT(e.first_name, ' ', e.last_name) AS uploaded_by_name
       FROM project_documents d LEFT JOIN employees e ON e.id = d.uploaded_by
       WHERE d.project_id = ? ORDER BY d.uploaded_at DESC`,
      [projectId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// POST /api/projects/:projectId/documents — admin only — upload file
router.post('/', verifyToken, requireRole('admin'), upload.single('file'), async (req, res) => {
  const { projectId } = req.params;
  const { employee_id } = req.user;
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  try {
    const [result] = await pool.query(
      'INSERT INTO project_documents (project_id, file_name, file_path, uploaded_by) VALUES (?, ?, ?, ?)',
      [projectId, req.file.originalname, req.file.path, employee_id || null]
    );
    res.status(201).json({ message: 'Document uploaded successfully', document_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to upload document' });
  }
});

// DELETE /api/projects/:projectId/documents/:id — admin only
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM project_documents WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Document not found' });
    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

export default router;
