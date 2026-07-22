// routes/meta.js
// Read-only lookup data for dropdowns (departments, designations).
// These mirror the legacy `tbl_departments` / `designations` tables —
// employees.department_id and employees.designation_id store the
// `unique_code` string from these tables (NOT the numeric id).
import { Router } from 'express';
import pool from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

// GET /api/departments — any logged-in user (needed for the Add Employee form)
router.get('/departments', verifyToken, async (req, res) => {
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

// GET /api/designations — all designations, or filtered by ?department_id=<unique_code>
// (same as the legacy AJAX "get_designation" call that ran when the
// Department dropdown changed)
router.get('/designations', verifyToken, async (req, res) => {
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

export default router;
