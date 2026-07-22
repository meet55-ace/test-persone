// routes/designations.js
import { Router } from 'express';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { generateUniqueCode } from '../utils/generateCode.js';

const router = Router();

// POST /api/designations — admin only, creates a designation under a department
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { department_id, designation_name } = req.body; // department_id = a tbl_departments.unique_code

  if (!department_id || !designation_name) {
    return res.status(400).json({ error: 'department_id and designation_name are required' });
  }

  try {
    // make sure the department actually exists before attaching a designation to it
    const [deptRows] = await pool.query(
      'SELECT unique_code FROM tbl_departments WHERE unique_code = ?',
      [department_id]
    );
    if (deptRows.length === 0) {
      return res.status(404).json({ error: 'No department found with that department_id' });
    }

    const uniqueCode = generateUniqueCode();

    await pool.query(
      'INSERT INTO designations (unique_code, department_id, designation_name) VALUES (?, ?, ?)',
      [uniqueCode, department_id, designation_name]
    );

    res.status(201).json({
      message: 'Designation created successfully',
      designation: { unique_code: uniqueCode, department_id, designation_name },
    });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A designation with this code already exists' });
    }
    res.status(500).json({ error: 'Failed to create designation' });
  }
});

// GET /api/designations — any logged-in user, optional ?department_id= filter
router.get('/', verifyToken, async (req, res) => {
  const { department_id } = req.query;

  try {
    const sql = department_id
      ? 'SELECT unique_code, department_id, designation_name FROM designations WHERE department_id = ? ORDER BY designation_name'
      : 'SELECT unique_code, department_id, designation_name FROM designations ORDER BY designation_name';
    const params = department_id ? [department_id] : [];

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch designations' });
  }
});

// PUT /api/designations/:unique_code — admin only
router.put('/:unique_code', verifyToken, requireRole('admin'), async (req, res) => {
  const { unique_code } = req.params;
  const { department_id, designation_name } = req.body;

  if (!designation_name) {
    return res.status(400).json({ error: 'designation_name is required' });
  }

  try {
    // department_id is optional on update — only validate/change it if provided
    if (department_id) {
      const [deptRows] = await pool.query(
        'SELECT unique_code FROM tbl_departments WHERE unique_code = ?',
        [department_id]
      );
      if (deptRows.length === 0) {
        return res.status(404).json({ error: 'No department found with that department_id' });
      }
    }

    const [result] = await pool.query(
      `UPDATE designations
       SET designation_name = ?, department_id = COALESCE(?, department_id)
       WHERE unique_code = ?`,
      [designation_name, department_id || null, unique_code]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Designation not found' });
    }

    res.json({ message: 'Designation updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update designation' });
  }
});

// DELETE /api/designations/:unique_code — admin only
router.delete('/:unique_code', verifyToken, requireRole('admin'), async (req, res) => {
  const { unique_code } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM designations WHERE unique_code = ?', [unique_code]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Designation not found' });
    }

    res.json({ message: 'Designation deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete designation' });
  }
});

export default router;
