// routes/employees.js
import { Router } from 'express';
import bcrypt from 'bcrypt';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

// POST /api/employees — admin only, creates employee + their login together
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { name, department, position, joining_date, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  try {
    // Step 1: insert into employees
    const [empResult] = await pool.query(
      'INSERT INTO employees (name, department, position, joining_date) VALUES (?, ?, ?, ?)',
      [name, department || null, position || null, joining_date || null]
    );

    const newEmployeeId = empResult.insertId; // MySQL tells us the new row's id

    // Step 2: hash the password admin typed
    const hashedPassword = await bcrypt.hash(password, 10);

    // Step 3: insert into users, linked to that employee
    await pool.query(
      'INSERT INTO users (email, password, role, employee_id) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, 'employee', newEmployeeId]
    );

    res.status(201).json({
      message: 'Employee created successfully',
      employee: { id: newEmployeeId, name, department, position, joining_date, email },
    });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// GET /api/employees — admin only for now, lists everyone
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, department, position, joining_date FROM employees ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});




// GET /api/employees/me — any logged-in employee gets ONLY their own record
router.get('/me', verifyToken, async (req, res) => {
  // req.user comes from the JWT — this is the employee_id embedded at login time,
  // NOT something the client can fake or change, since the token is signed.
  const { employee_id, role } = req.user;

  if (role === 'admin') {
    return res.status(400).json({ error: 'Admin accounts are not linked to an employee record' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, name, department, position, joining_date FROM employees WHERE id = ?',
      [employee_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Employee record not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch your data' });
  }
});

export default router;