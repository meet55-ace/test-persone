// seed.js — run once to fill every table with test data
// Usage: node seed.js
import bcrypt from 'bcrypt';
import pool from './db.js';
import { generateUniqueCode } from './utils/generateCode.js';

async function seed() {
  console.log('Seeding started...\n');

  // ---------- 1. Admin login ----------
  const adminEmail = 'admin@hrm.com';
  const adminPassword = 'admin123';
  const hashedAdminPw = await bcrypt.hash(adminPassword, 10);

  const adminCode = generateUniqueCode();
  await pool.query('DELETE FROM user WHERE email = ?', [adminEmail]);
  await pool.query(
    'INSERT INTO user (user_code, email, user_name, password, role, status, user_type) VALUES (?, ?, ?, ?, "admin", "on", "admin")',
    [adminCode, adminEmail, 'admin', hashedAdminPw]
  );
  console.log('✔ Admin user created (admin@hrm.com / admin123)');

  // ---------- 2. Departments ----------
  const departmentNames = ['Engineering', 'Human Resources', 'Sales', 'Marketing', 'Finance'];
  const departmentCodes = [];

  for (const name of departmentNames) {
    const code = generateUniqueCode();
    await pool.query(
      'INSERT INTO tbl_departments (unique_code, department_name) VALUES (?, ?)',
      [code, name]
    );
    departmentCodes.push(code);
  }
  console.log(`✔ ${departmentNames.length} departments created`);

  // ---------- 3. Designations (one per department) ----------
  const designationNames = ['Software Engineer', 'HR Executive', 'Sales Executive', 'Marketing Manager', 'Accountant'];

  for (let i = 0; i < designationNames.length; i++) {
    await pool.query(
      'INSERT INTO designations (unique_code, department_id, designation_name) VALUES (?, ?, ?)',
      [generateUniqueCode(), departmentCodes[i], designationNames[i]]
    );
  }
  console.log(`✔ ${designationNames.length} designations created`);

  // ---------- 4. Employees + PM + logins ----------
  const employeeData = [
    { first_name: 'Priya', last_name: 'Mehta', email: 'priya@hrm.com', username: 'priya.mehta', role: 'employee' },
    { first_name: 'Aarav', last_name: 'Shah', email: 'aarav@hrm.com', username: 'aarav.shah', role: 'employee' },
    { first_name: 'Rahul', last_name: 'Sen', email: 'rahul@hrm.com', username: 'rahul.sen', role: 'employee' },
    { first_name: 'Vikram', last_name: 'Singh', email: 'pm@hrm.com', username: 'pm.vikram', role: 'pm' },
  ];
  const employeeIds = [];
  const hashedEmpPw = await bcrypt.hash('employee123', 10);
  const hashedPmPw = await bcrypt.hash('pm123', 10);

  for (const emp of employeeData) {
    const uniqueCode = generateUniqueCode();
    await pool.query('DELETE FROM user WHERE email = ?', [emp.email]); // clean re-run safety
    const [empResult] = await pool.query(
      'INSERT INTO employees (unique_code, first_name, last_name, email, user_name, role, emp_status) VALUES (?, ?, ?, ?, ?, ?, "on")',
      [uniqueCode, emp.first_name, emp.last_name, emp.email, emp.username, emp.role]
    );
    const employeeId = empResult.insertId;
    employeeIds.push(employeeId);

    const pw = emp.role === 'pm' ? hashedPmPw : hashedEmpPw;
    await pool.query(
      'INSERT INTO user (user_code, email, user_name, password, first_name, last_name, role, status, user_type) VALUES (?, ?, ?, ?, ?, ?, ?, "on", "user")',
      [uniqueCode, emp.email, emp.username, pw, emp.first_name, emp.last_name, emp.role]
    );
  }
  console.log(`✔ ${employeeData.length} employees/PM created (passwords: employee123 for employees, pm123 for PM)`);

  // ---------- 5. Projects ----------
  const projCode = generateUniqueCode();
  const [projectResult] = await pool.query(
    "INSERT INTO projects (unique_code, project_code, name, description, owner_id, start_date, end_date, status) VALUES (?, 'TEMP', ?, ?, ?, ?, ?, 'active')",
    [projCode, 'Website Redesign', 'Q1 website revamp project', employeeIds[0], '2026-08-01', '2026-12-31']
  );
  const projectId = projectResult.insertId;
  await pool.query('UPDATE projects SET project_code = ? WHERE id = ?', [`GR-${projectId}`, projectId]);
  console.log('✔ 1 project created: Website Redesign');

  // ---------- 6. Project users ----------
  for (const empId of employeeIds) {
    await pool.query(
      `INSERT IGNORE INTO project_users (project_id, employee_id, project_role, portal_role)
       VALUES (?, ?, ?, ?)`,
      [projectId, empId, empId === employeeIds[0] ? 'Project Owner' : 'Employee', empId === employeeIds[0] ? 'Portal Owner' : 'Employee']
    );
  }
  console.log(`✔ ${employeeIds.length} employees added to the project`);

  // ---------- 7. Task list ----------
  const taskListCode = generateUniqueCode();
  const [taskListResult] = await pool.query(
    "INSERT INTO task_lists (unique_code, project_id, name, sort_order) VALUES (?, ?, 'General', 0)",
    [taskListCode, projectId]
  );
  const taskListId = taskListResult.insertId;
  console.log('✔ 1 task list created: General');

  // ---------- 8. Tasks ----------
  const taskData = [
    { name: 'Design homepage mockup', owner: employeeIds[0], priority: 'high', status: 'open' },
    { name: 'Set up API routes', owner: employeeIds[1], priority: 'medium', status: 'in_progress' },
    { name: 'Fix login bug', owner: employeeIds[2], priority: 'high', status: 'open' },
  ];

  for (const t of taskData) {
    const taskUniqueCode = generateUniqueCode();
    const [taskResult] = await pool.query(
      `INSERT INTO tasks (unique_code, project_id, task_list_id, task_name, description, owner_id, start_date, due_date, priority, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [taskUniqueCode, projectId, taskListId, t.name, `${t.name} — description here`, t.owner, '2026-08-01', '2026-08-10', t.priority, t.status]
    );
    const taskId = taskResult.insertId;
    await pool.query('INSERT IGNORE INTO task_assignees (task_id, employee_id) VALUES (?, ?)', [taskId, t.owner]);
  }
  console.log(`✔ ${taskData.length} tasks created with assignees`);

  console.log('\nSeeding complete! Test accounts:');
  console.log('  Admin:    admin@hrm.com / admin123');
  console.log('  Employee: priya@hrm.com / employee123 (also aarav@hrm.com, rahul@hrm.com)');

  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
