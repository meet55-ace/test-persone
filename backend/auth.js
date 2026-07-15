// auth.js
import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from './db.js';

const router = Router();

const JWT_SECRET = 'change_this_to_a_long_random_string_later'; // we'll move this to .env soon

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    // Step A: find the user by email
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    console.log('Found rows:', rows);
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = rows[0];

    // Step B: compare submitted password against the stored hash
    const isMatch = await bcrypt.compare(password, user.password);

    console.log('Password match:', isMatch);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Step C: create a token containing the info we'll need on every future request
    const token = jwt.sign(
      { id: user.id, role: user.role, employee_id: user.employee_id },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Step D: send token + basic user info back to React
    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role, employee_id: user.employee_id },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;