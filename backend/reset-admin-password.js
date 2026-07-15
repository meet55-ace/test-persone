// seed-admin.js — run once to create/update the admin login, no manual copy-paste
import bcrypt from 'bcrypt';
import pool from './db.js';

const email = 'admin@hrm.com';
const plainPassword = 'admin123';

const hashed = await bcrypt.hash(plainPassword, 10);

// Delete any existing admin row first, then insert a fresh one
await pool.query('DELETE FROM users WHERE email = ?', [email]);

await pool.query(
  'INSERT INTO users (email, password, role, employee_id) VALUES (?, ?, ?, ?)',
  [email, hashed, 'admin', null]
);

console.log('Admin user created successfully with email:', email);
process.exit(0);