// routes/auth.js
import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db.js';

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

    const token = jwt.sign(
      {
        id: user.id,
        user_code: user.user_code,
        user_name: user.user_name,
        email: user.email,
        role: user.role,
        user_type: user.user_type,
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
        photo: user.photo,
      },
    });
  } catch (err) {
    console.error('LOGIN ERROR:', err.message);
    console.error(err.stack);
    res.status(500).json({ error: 'Login failed', debug: err.message });
  }
});

export default router;
