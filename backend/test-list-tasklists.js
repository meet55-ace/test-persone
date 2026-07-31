import pool from './db.js';

async function run() {
  try {
    const [rows] = await pool.query('SELECT id, project_id, name, unique_code FROM task_lists');
    console.log(rows);
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}
run();
