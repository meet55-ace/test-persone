// routes/auth.js
import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET;

// POST /api/auth/login
// Matches against the legacy `user` table (email OR user_name), same as
// the old system. Uses employee_id.js's employees.unique_code = user.user_code
// as the link between the two tables.
router.post('/login', async (req, res) => {
  const { identifier, email, username, password } = req.body;
  const loginValue = identifier || email || username;

  if (!loginValue || !password) {
    return res.status(400).json({ error: 'Email/username and password are required' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM user WHERE (email = ? OR user_name = ?) LIMIT 1',
      [loginValue, loginValue]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email/username or password' });
    }

    const user = rows[0];

    

    // Legacy rows can have an empty password (e.g. users imported without a
    // login yet) — bcrypt.compare throws on an empty hash, so guard first.
    if (!user.password) {
      return res.status(401).json({ error: 'Invalid email/username or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email/username or password' });
    }

    if (user.status !== 'on') {
      return res.status(403).json({ error: 'This account has been Inactive' });
    }

    let employee_id = null;
    let client_id = null;
    if (user.role === 'client' && user.user_code) {
      const [clientRows] = await pool.query(
        'SELECT id FROM clients WHERE unique_code = ? LIMIT 1',
        [user.user_code]
      );
      if (clientRows.length > 0) {
        client_id = clientRows[0].id;
      }
    } else if (user.user_code) {
      const [empRows] = await pool.query(
        'SELECT id FROM employees WHERE unique_code = ? LIMIT 1',
        [user.user_code]
      );
      if (empRows.length > 0) {
        employee_id = empRows[0].id;
      }
    }

    const token = jwt.sign(
      {
        id: user.id,
        user_code: user.user_code,
        user_name: user.user_name,
        email: user.email,
        role: user.role,
        user_type: user.user_type,
        employee_id,
        client_id,
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        user_code: user.user_code,
        user_name: user.user_name,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        user_type: user.user_type,
        employee_id,
        client_id,
        photo: user.photo,
      },
    });
  } catch (err) {
    console.error('LOGIN ERROR:', err.message);
    console.error(err.stack);
    res.status(500).json({ error: 'Login failed', debug: err.message });
  }
});

// --------------------------------------------------------------
// POST /api/auth/change-password
// Body:
// {
//   "currentPassword": "oldpassword",
//   "newPassword": "newpassword"
// }
// --------------------------------------------------------------


router.post('/change-password', verifyToken, async (req, res) => {

   console.log("CHANGE PASSWORD API HIT");
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      error: 'Current password and new password are required'
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      error: 'New password must be at least 6 characters'
    });
  }

  try {
    const userId = req.user.id;

    const [rows] = await pool.query(
      'SELECT password FROM user WHERE id = ? LIMIT 1',
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(401).json({
        error: 'Current password is incorrect'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      'UPDATE user SET password = ? WHERE id = ?',
      [hashedPassword, userId]
    );

    res.json({
      message: 'Password changed successfully'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to change password'
    });
  }
});


console.log("Auth routes loaded");

router.get('/hello', (req, res) => {
  res.json({ message: 'Hello Auth' });
});
export default router;
