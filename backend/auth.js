// auth.js — lives directly inside backend/, NOT inside routes/
import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from './db.js';

const router = Router();

const JWT_SECRET = '49e9fd1ba50ed1d433e08c19e3a2243465ac605581cbfae19768f0085855d1571d1b7fc33dca017f29fd32177eba1eb9dc92adc066006d6d112ce0f798ef2da8';

router.post('/login', async (req, res) => {
  // accepts "identifier" (preferred) OR "email"/"username" individually,
  // so it works whether frontend sends one field or the other
  const { identifier, email, username, password } = req.body;
  const loginValue = identifier || email || username;

  if (!loginValue || !password) {
    return res.status(400).json({ error: 'Email/username and password are required' });
  }

  try {
    // matches against EITHER column — whichever the user typed
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [loginValue, loginValue]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email/username or password' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email/username or password' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, employee_id: user.employee_id },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        employee_id: user.employee_id,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;
