import pool from './db.js';

async function fixVikramLink() {
  try {
    // 1. Sync user.user_code to employees.unique_code for pm.vikram
    const [emp] = await pool.query("SELECT id, unique_code FROM employees WHERE first_name = 'Vikram'");
    if (emp.length > 0) {
      const code = emp[0].unique_code;
      const empId = emp[0].id;
      console.log(`Setting user_code = ${code} for pm.vikram (empId: ${empId})`);
      await pool.query("UPDATE user SET user_code = ? WHERE user_name = 'pm.vikram'", [code]);

      // Assign Vikram to projects 1, 2, 3, 4, 5 if not already assigned
      const [projects] = await pool.query("SELECT id FROM projects LIMIT 5");
      for (const p of projects) {
        await pool.query(
          "INSERT IGNORE INTO project_users (project_id, employee_id, project_role, portal_role) VALUES (?, ?, 'Project Manager', 'pm')",
          [p.id, empId]
        );
      }
      console.log("✔ Vikram assigned as Project Manager to projects 1-5!");
    }
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}

fixVikramLink();
