import 'dotenv/config';
import pool from '../db.js';
import jwt from 'jsonwebtoken';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const JWT_SECRET = process.env.JWT_SECRET;

async function main() {
  try {
    const [rows] = await pool.query("SELECT * FROM user WHERE status='on' LIMIT 1");
    if (rows.length === 0) {
      console.error('No active users found in user table');
      process.exit(1);
    }

    const user = rows[0];
    console.log('Using user:', { id: user.id, user_code: user.user_code, email: user.email, user_name: user.user_name });

    // Create an auth token for the user
    const token = jwt.sign({ id: user.id, user_code: user.user_code, user_name: user.user_name, email: user.email, role: user.role, user_type: user.user_type }, JWT_SECRET, { expiresIn: '8h' });

    // Test profile update
    const newFirst = 'TestFirst_' + Date.now();
    console.log('Calling PUT /api/auth/profile to set first_name =', newFirst);
    const putRes = await fetch(`${BACKEND_URL}/api/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ first_name: newFirst }),
    });

    console.log('PUT status', putRes.status);
    const putJson = await putRes.json().catch(() => null);
    console.log('PUT body', putJson);

    // Create reset token and call reset-password
    const resetToken = jwt.sign({ user_code: user.user_code, email: user.email, type: 'password_reset' }, JWT_SECRET, { expiresIn: '1h' });
    const newPassword = 'TmpPass!' + Math.floor(Math.random()*10000);
    console.log('Calling POST /api/auth/reset-password with newPassword =', newPassword);
    const resetRes = await fetch(`${BACKEND_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: resetToken, newPassword }),
    });
    console.log('RESET status', resetRes.status);
    const resetJson = await resetRes.json().catch(() => null);
    console.log('RESET body', resetJson);

    // Try login with new password
    console.log('Trying login with new password');
    const loginRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: user.email || user.user_name, password: newPassword }),
    });
    console.log('LOGIN status', loginRes.status);
    const loginJson = await loginRes.json().catch(() => null);
    console.log('LOGIN body', loginJson);

    process.exit(0);
  } catch (err) {
    console.error('TEST ERROR', err);
    process.exit(2);
  }
}

main();
