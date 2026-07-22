// seed-admin.js
// Run this ONCE on a fresh database to create the first admin login,
// since every /api/employees route requires an existing admin token
// (chicken-and-egg problem on a brand new DB).
//
// Usage:  node seed-admin.js
import 'dotenv/config';
import bcrypt from 'bcrypt';
import pool from './db.js';
import { generateUniqueCode } from './utils/generateCode.js';

const ADMIN = {
  user_name: 'admin',
  email: 'admin@example.com',
  password: 'Admin@123', // change this after first login
  first_name: 'Admin',
  last_name: '',
  role: 'CEO',
  user_type: 'admin',
};

async function seedAdmin() {
  try {
    const [existing] = await pool.query(
      'SELECT id FROM user WHERE user_name = ? OR email = ?',
      [ADMIN.user_name, ADMIN.email]
    );

    if (existing.length > 0) {
      console.log('Admin already exists, skipping.');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(ADMIN.password, 10);
    const userCode = generateUniqueCode();

    await pool.query(
      `INSERT INTO user (user_code, user_name, email, password, first_name, last_name, role, status, user_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'on', ?)`,
      [userCode, ADMIN.user_name, ADMIN.email, hashedPassword, ADMIN.first_name, ADMIN.last_name, ADMIN.role, ADMIN.user_type]
    );

    console.log('Admin created successfully:');
    console.log(`  user_name: ${ADMIN.user_name}`);
    console.log(`  email: ${ADMIN.email}`);
    console.log(`  password: ${ADMIN.password}`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed admin:', err);
    process.exit(1);
  }
}

seedAdmin();
