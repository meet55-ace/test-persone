// routes/departments.js
import { Router } from 'express';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { generateUniqueCode } from '../utils/generateCode.js';

const router = Router();

// POST /api/departments — admin only, creates a department
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { department_name } = req.body;

  if (!department_name) {
    return res.status(400).json({ error: 'department_name is required' });
  }

  try {
    const uniqueCode = generateUniqueCode();

    await pool.query(
      'INSERT INTO tbl_departments (unique_code, department_name) VALUES (?, ?)',
      [uniqueCode, department_name]
    );

    res.status(201).json({
      message: 'Department created successfully',
      department: { unique_code: uniqueCode, department_name },
    });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A department with this code already exists' });
    }
    res.status(500).json({ error: 'Failed to create department' });
  }
});

// GET /api/departments — any logged-in user (needed for Add Employee dropdown)
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT unique_code, department_name FROM tbl_departments ORDER BY department_name'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
});

// PUT /api/departments/:unique_code — admin only
router.put('/:unique_code', verifyToken, requireRole('admin'), async (req, res) => {
  const { unique_code } = req.params;
  const { department_name } = req.body;

  if (!department_name) {
    return res.status(400).json({ error: 'department_name is required' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE tbl_departments SET department_name = ? WHERE unique_code = ?',
      [department_name, unique_code]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Department not found' });
    }

    res.json({ message: 'Department updated successfully', department: { unique_code, department_name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update department' });
  }
});

// DELETE /api/departments/:unique_code — admin only
router.delete('/:unique_code', verifyToken, requireRole('admin'), async (req, res) => {
  const { unique_code } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM tbl_departments WHERE unique_code = ?', [unique_code]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Department not found' });
    }

    res.json({ message: 'Department deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete department' });
  }
});

export default router;
