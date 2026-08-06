// routes/employees.js
import { Router } from 'express';
import bcrypt from 'bcrypt';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { generateUniqueCode } from '../utils/generateCode.js';

const router = Router();

// Essential task-management columns on `employees` table:
const EMPLOYEE_FIELDS = [
  'first_name', 'last_name', 'email', 'user_name', 'role', 'emp_status'
];

// Only keeps keys that are (a) present in the request body and (b) allowed
function pickFields(body, allowedFields) {
  const result = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) result[field] = body[field];
  }
  return result;
}

function buildInsert(table, data) {
  const columns = Object.keys(data);
  const placeholders = columns.map(() => '?').join(', ');
  const values = columns.map((c) => data[c]);
  return {
    sql: `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`,
    values,
  };
}

function buildUpdate(table, data, whereClause) {
  const columns = Object.keys(data);
  const setClause = columns.map((c) => `${c} = ?`).join(', ');
  const values = columns.map((c) => data[c]);
  return {
    sql: `UPDATE ${table} SET ${setClause} WHERE ${whereClause}`,
    values,
  };
}

// POST /api/employees — admin only, creates an employees row + its linked
// user (login) row together.
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { password, full_name, role: inputRole, ...body } = req.body;
  let first_name = body.first_name;
  let last_name = body.last_name || '';

  if (full_name && !first_name) {
    const parts = full_name.trim().split(' ');
    first_name = parts[0];
    last_name = parts.slice(1).join(' ');
  }

  const email = body.email;
  const user_name = body.user_name || body.username;
  const role = inputRole === 'pm' || inputRole === 'Project Manager' ? 'pm' : 'employee';

  if (!first_name || !email || !user_name || !password) {
    return res.status(400).json({ error: 'Full Name (or first_name), email, username, and password are required' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const uniqueCode = generateUniqueCode();
    const employeeData = {
      first_name,
      last_name,
      email,
      user_name,
      role,
      emp_status: 'on',
      unique_code: uniqueCode,
    };

    const empInsert = buildInsert('employees', employeeData);
    const [empResult] = await connection.query(empInsert.sql, empInsert.values);

    const hashedPassword = await bcrypt.hash(password, 10);

    const userInsert = buildInsert('user', {
      user_code: uniqueCode,
      user_name,
      email,
      password: hashedPassword,
      first_name,
      last_name,
      role,
      status: 'on',
      user_type: 'user',
    });
    await connection.query(userInsert.sql, userInsert.values);

    await connection.commit();

    res.status(201).json({
      message: 'Employee created successfully',
      employee: { id: empResult.insertId, unique_code: uniqueCode, ...employeeData },
    });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email or username already exists' });
    }
    res.status(500).json({ error: 'Failed to create employee' });
  } finally {
    connection.release();
  }
});

// GET /api/employees — lists everyone (joined with their login row)
router.get('/', verifyToken, requireRole('admin', 'pm', 'user', 'employee'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.*, u.role AS login_role, u.user_type, u.status
       FROM employees e
       LEFT JOIN user u ON u.user_code = e.unique_code
       WHERE e.role IN ('employee', 'pm')
         AND (u.user_type IS NULL OR u.user_type <> 'admin')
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
  const { user_code, user_type } = req.user;

  if (user_type === 'admin') {
    return res.status(400).json({ error: 'Admin accounts are not linked to an employee record' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT e.*, u.role AS login_role, u.user_type, u.status
       FROM employees e
       LEFT JOIN user u ON u.user_code = e.unique_code
       WHERE e.unique_code = ?`,
      [user_code]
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


// GET /api/employees/:unique_code
// Admin only - View single employee details
router.get('/:unique_code', verifyToken, requireRole('admin'), async (req, res) => {
  const { unique_code } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT
          e.*,
          u.role AS login_role,
          u.user_type,
          u.status
       FROM employees e
       LEFT JOIN user u
       ON u.user_code = e.unique_code
       WHERE e.unique_code = ?
         AND e.role IN ('employee', 'pm')
         AND (u.user_type IS NULL OR u.user_type <> 'admin')`,
      [unique_code]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        error: 'Employee not found'
      });
    }

    res.status(200).json({
      message: 'Employee fetched successfully',
      employee: rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to fetch employee'
    });
  }
});

// PUT /api/employees/:unique_code — admin only, updates employees fields and keeps
// the mirrored columns on `user` (first_name, last_name, email, user_name,
// role, photo) in sync.
router.put('/:unique_code', verifyToken, requireRole('admin'), async (req, res) => {
  const { unique_code } = req.params;
  const { full_name, role: inputRole, ...body } = req.body;
  let first_name = body.first_name;
  let last_name = body.last_name || '';

  if (full_name && !first_name) {
    const parts = full_name.trim().split(' ');
    first_name = parts[0];
    last_name = parts.slice(1).join(' ');
  }

  const email = body.email;
  const user_name = body.user_name || body.username;
  const role = inputRole ? (inputRole === 'pm' || inputRole === 'Project Manager' ? 'pm' : 'employee') : undefined;

  if (!first_name && !email && !user_name && !role) {
    return res.status(400).json({ error: 'No fields provided for update' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existingRows] = await connection.query(
      'SELECT unique_code FROM employees WHERE unique_code = ?',
      [unique_code]
    );

    if (existingRows.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({
        error: 'Employee not found',
      });
    }

    const employeeData = {};
    if (first_name !== undefined) employeeData.first_name = first_name;
    if (last_name !== undefined) employeeData.last_name = last_name;
    if (email !== undefined) employeeData.email = email;
    if (user_name !== undefined) employeeData.user_name = user_name;
    if (role !== undefined) employeeData.role = role;

    if (Object.keys(employeeData).length > 0) {
      const empUpdate = buildUpdate(
        'employees',
        employeeData,
        'unique_code = ?'
      );

      await connection.query(
        empUpdate.sql,
        [...empUpdate.values, unique_code]
      );

      const userUpdateData = { ...employeeData };
      const userUpdate = buildUpdate('user', userUpdateData, 'user_code = ?');
      await connection.query(
        userUpdate.sql,
        [...userUpdate.values, unique_code]
      );
    }

    await connection.commit();

    res.json({
      message: 'Employee updated successfully',
      employee: {
        unique_code,
        ...employeeData,
      },
    });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email or username already in use' });
    }
    res.status(500).json({ error: 'Failed to update employee' });
  } finally {
    connection.release();
  }
});

router.patch('/:unique_code/status', verifyToken, requireRole('admin'), async (req, res) => {
    const { unique_code } = req.params;
    const { status } = req.body;

    // 1. Strict Input Validation
    if (status !== 'on' && status !== 'off') {
        return res.status(400).json({ error: "Invalid status. Allowed values are 'on' or 'off'." });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 2. Update employees table
        const [empResult] = await connection.query(
            'UPDATE employees SET emp_status = ? WHERE unique_code = ?',
            [status, unique_code]
        );

        // 3. Update user table
        await connection.query(
            'UPDATE user SET status = ? WHERE user_code = ?',
            [status, unique_code]
        );

        // 4. Check if the record actually existed
        if (empResult.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ error: 'Employee or User not found.' });
        }

        await connection.commit();
        res.json({ message: `Status updated successfully to ${status}` });

    } catch (error) {
        await connection.rollback();
        console.error('Transaction Error:', error);
        res.status(500).json({ error: 'Internal server error' });

    } finally {
        connection.release();
    }
});



// DELETE /api/employees/:unique_code
router.delete('/:unique_code', verifyToken, requireRole('admin'), async (req, res) => {
  const { unique_code } = req.params;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

  const [existingRows] = await connection.query(
      'SELECT unique_code FROM employees WHERE unique_code = ?',
      [unique_code]
    );

    if (existingRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        error: 'Employee not found',
      });
    }
    await connection.query(
      'DELETE FROM user WHERE user_code = ?',
      [unique_code]
    );
   await connection.query(
    'DELETE FROM employees WHERE unique_code = ?',
    [unique_code]
  );

    await connection.commit();

    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to delete employee' });
  } finally {
    connection.release();
  }
});

export default router;
