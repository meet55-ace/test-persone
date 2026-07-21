// routes/employees.js
import { Router } from 'express';
import bcrypt from 'bcrypt';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

// POST /api/employees — admin only, creates employee + their login together
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { first_name, last_name, email, username, password } = req.body;

  if (!first_name || !email || !username || !password) {
    return res.status(400).json({ error: 'First name, email, username, and password are required' });
  }

  try {
    const [empResult] = await pool.query(
      'INSERT INTO employees (first_name, last_name) VALUES (?, ?)',
      [first_name, last_name || null]
    );

    const newEmployeeId = empResult.insertId;
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      'INSERT INTO users (email, username, password, role, employee_id) VALUES (?, ?, ?, ?, ?)',
      [email, username, hashedPassword, 'employee', newEmployeeId]
    );

    res.status(201).json({
      message: 'Employee created successfully',
      employee: { id: newEmployeeId, first_name, last_name, email, username },
    });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email or username already exists' });
    }
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// GET /api/employees — admin only, lists everyone
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.id, e.first_name, e.last_name, u.email, u.username
       FROM employees e
       LEFT JOIN users u ON u.employee_id = e.id
       ORDER BY e.id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// GET /api/employees/me — logged-in employee's own record
router.get('/me', verifyToken, async (req, res) => {
  const { employee_id, role } = req.user;

  if (role === 'admin') {
    return res.status(400).json({ error: 'Admin accounts are not linked to an employee record' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT e.id, e.first_name, e.last_name, u.email, u.username
       FROM employees e
       LEFT JOIN users u ON u.employee_id = e.id
       WHERE e.id = ?`,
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

// PUT /api/employees/:id — admin only, update employee's name (and optionally email/username)
router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, email, username } = req.body;

  if (!first_name) {
    return res.status(400).json({ error: 'First name is required' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE employees SET first_name = ?, last_name = ? WHERE id = ?',
      [first_name, last_name || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    // Only update email/username if they were actually provided
    if (email || username) {
      const fields = [];
      const values = [];
      if (email) { fields.push('email = ?'); values.push(email); }
      if (username) { fields.push('username = ?'); values.push(username); }
      values.push(id);

      await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE employee_id = ?`, values);
    }

    res.json({
      message: 'Employee updated successfully',
      employee: { id: Number(id), first_name, last_name, email, username },
    });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email or username already in use' });
    }
    res.status(500).json({ error: 'Failed to update employee' });
  }
});

// DELETE /api/employees/:id — admin only, removes employee AND their login
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query('DELETE FROM users WHERE employee_id = ?', [id]);
    const [result] = await pool.query('DELETE FROM employees WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
});

export default router;
