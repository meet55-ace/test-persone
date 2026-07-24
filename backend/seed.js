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

  await pool.query('DELETE FROM user WHERE email = ?', [adminEmail]);
  await pool.query(
    'INSERT INTO user (email, username, password, role, employee_id) VALUES (?, ?, ?, ?, ?)',
    [adminEmail, 'admin', hashedAdminPw, 'admin', null]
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

  // ---------- 4. Employees + their logins ----------
  const employeeData = [
    { first_name: 'Priya', last_name: 'Mehta', email: 'priya@hrm.com', username: 'priya.mehta' },
    { first_name: 'Aarav', last_name: 'Shah', email: 'aarav@hrm.com', username: 'aarav.shah' },
    { first_name: 'Rahul', last_name: 'Sen', email: 'rahul@hrm.com', username: 'rahul.sen' },
  ];
  const employeeIds = [];
  const hashedEmpPw = await bcrypt.hash('employee123', 10);

  for (const emp of employeeData) {
    await pool.query('DELETE FROM user WHERE email = ?', [emp.email]); // clean re-run safety
    const [empResult] = await pool.query(
      'INSERT INTO employees (first_name, last_name) VALUES (?, ?)',
      [emp.first_name, emp.last_name]
    );
    const employeeId = empResult.insertId;
    employeeIds.push(employeeId);

    await pool.query(
      'INSERT INTO user (email, username, password, role, employee_id) VALUES (?, ?, ?, ?, ?)',
      [emp.email, emp.username, hashedEmpPw, 'employee', employeeId]
    );
  }
  console.log(`✔ ${employeeData.length} employees created (password for all: employee123)`);

  // ---------- 5. Projects ----------
  const [projectResult] = await pool.query(
    "INSERT INTO projects (project_code, name, description, owner_id, start_date, end_date, status) VALUES ('TEMP', ?, ?, ?, ?, ?, 'active')",
    ['Website Redesign', 'Q1 website revamp project', employeeIds[0], '2026-08-01', '2026-12-31']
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
  const [taskListResult] = await pool.query(
    "INSERT INTO task_lists (project_id, name, sort_order) VALUES (?, 'General', 0)",
    [projectId]
  );
  const taskListId = taskListResult.insertId;
  console.log('✔ 1 task list created: General');

  // ---------- 8. Tags ----------
  const tagNames = ['urgent', 'design', 'backend'];
  const tagIds = [];
  for (const tagName of tagNames) {
    const [tagResult] = await pool.query(
      'INSERT INTO tags (project_id, tag_name, color) VALUES (?, ?, ?)',
      [projectId, tagName, '#' + Math.floor(Math.random() * 16777215).toString(16)]
    );
    tagIds.push(tagResult.insertId);
  }
  console.log(`✔ ${tagNames.length} tags created`);

  // ---------- 9. Tasks ----------
  const taskData = [
    { name: 'Design homepage mockup', owner: employeeIds[0], priority: 'high', status: 'open', tag: tagIds[1] },
    { name: 'Set up API routes', owner: employeeIds[1], priority: 'medium', status: 'in_progress', tag: tagIds[2] },
    { name: 'Fix login bug', owner: employeeIds[2], priority: 'high', status: 'open', tag: tagIds[0] },
  ];

  for (const t of taskData) {
    const [taskResult] = await pool.query(
      `INSERT INTO tasks (project_id, task_list_id, task_name, description, owner_id, start_date, due_date, priority, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [projectId, taskListId, t.name, `${t.name} — description here`, t.owner, '2026-08-01', '2026-08-10', t.priority, t.status]
    );
    const taskId = taskResult.insertId;
    await pool.query('INSERT IGNORE INTO task_assignees (task_id, employee_id) VALUES (?, ?)', [taskId, t.owner]);
    await pool.query('INSERT IGNORE INTO task_tags (task_id, tag_id) VALUES (?, ?)', [taskId, t.tag]);
  }
  console.log(`✔ ${taskData.length} tasks created with tags + assignees`);

  console.log('\nSeeding complete! Test accounts:');
  console.log('  Admin:    admin@hrm.com / admin123');
  console.log('  Employee: priya@hrm.com / employee123 (also aarav@hrm.com, rahul@hrm.com)');

  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
