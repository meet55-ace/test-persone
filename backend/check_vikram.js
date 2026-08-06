import pool from './db.js';

async function checkVikram() {
  try {
    const [allEmployees] = await pool.query('SELECT id, unique_code, first_name, last_name, email, role FROM employees');
    console.log('All Employees:', allEmployees);

    const [pmUsers] = await pool.query('SELECT id, user_code, user_name, email, role FROM user WHERE role = "pm"');
    console.log('PM Users in user table:', pmUsers);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}

checkVikram();
