import pool from './db.js';
import { randomBytes } from 'crypto';

function makeUniqueCode() {
  return randomBytes(12).toString('base64url');
}

async function runMigration() {
  console.log('Starting schema migration...');
  const conn = await pool.getConnection();

  try {
    // 1. Alter clients table: add columns if they don't exist
    const [clientCols] = await conn.query('DESCRIBE `clients`');
    const cols = clientCols.map(c => c.Field);

    if (!cols.includes('unique_code')) {
      console.log('Adding unique_code to clients...');
      await conn.query('ALTER TABLE `clients` ADD COLUMN `unique_code` varchar(50) DEFAULT NULL');
    }
    if (!cols.includes('phone')) {
      console.log('Adding phone to clients...');
      await conn.query('ALTER TABLE `clients` ADD COLUMN `phone` varchar(20) DEFAULT NULL');
    }
    if (!cols.includes('address')) {
      console.log('Adding address to clients...');
      await conn.query('ALTER TABLE `clients` ADD COLUMN `address` text DEFAULT NULL');
    }
    if (!cols.includes('status')) {
      console.log('Adding status to clients...');
      await conn.query('ALTER TABLE `clients` ADD COLUMN `status` varchar(10) NOT NULL DEFAULT \'on\'');
    }

    // 2. Populate unique_code for existing clients
    const [existingClients] = await conn.query('SELECT id, unique_code FROM `clients`');
    for (const c of existingClients) {
      if (!c.unique_code) {
        const uCode = makeUniqueCode();
        console.log(`Setting unique_code for client id ${c.id} to ${uCode}`);
        await conn.query('UPDATE `clients` SET `unique_code` = ? WHERE id = ?', [uCode, c.id]);
      }
    }

    // 3. Add unique index if not exists
    const [indexes] = await conn.query('SHOW INDEX FROM `clients`');
    const hasUniqueIndex = indexes.some(idx => idx.Key_name === 'idx_clients_unique_code' || idx.Column_name === 'unique_code');
    if (!hasUniqueIndex) {
      console.log('Adding unique constraint on clients(unique_code)...');
      await conn.query('ALTER TABLE `clients` ADD UNIQUE INDEX `idx_clients_unique_code` (`unique_code`)');
    }

    // 4. Alter task_comments: make employee_id nullable and add client_id
    const [commentCols] = await conn.query('DESCRIBE `task_comments`');
    const cCols = commentCols.map(c => c.Field);

    const empIdCol = commentCols.find(c => c.Field === 'employee_id');
    if (empIdCol && empIdCol.Null === 'NO') {
      console.log('Modifying task_comments.employee_id to be nullable...');
      await conn.query('ALTER TABLE `task_comments` MODIFY COLUMN `employee_id` int(11) NULL');
    }

    if (!cCols.includes('client_id')) {
      console.log('Adding client_id to task_comments...');
      await conn.query('ALTER TABLE `task_comments` ADD COLUMN `client_id` int(11) DEFAULT NULL');
      console.log('Adding foreign key constraint for client_id in task_comments...');
      await conn.query('ALTER TABLE `task_comments` ADD CONSTRAINT `fk_task_comments_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE SET NULL');
    }

    // 5. Clean up employees table columns to only keep essential task management fields
    const [empCols] = await conn.query('DESCRIBE `employees`');
    const existingEmpCols = empCols.map(c => c.Field);
    const keepEmpCols = ['id', 'unique_code', 'first_name', 'last_name', 'email', 'user_name', 'role', 'emp_status', 'created_at', 'updated_at'];

    // Ensure missing essential columns are added if necessary
    if (!existingEmpCols.includes('first_name')) {
      await conn.query('ALTER TABLE `employees` ADD COLUMN `first_name` varchar(100) DEFAULT NULL');
    }
    if (!existingEmpCols.includes('last_name')) {
      await conn.query('ALTER TABLE `employees` ADD COLUMN `last_name` varchar(100) DEFAULT NULL');
    }
    if (!existingEmpCols.includes('email')) {
      await conn.query('ALTER TABLE `employees` ADD COLUMN `email` varchar(150) DEFAULT NULL');
    }
    if (!existingEmpCols.includes('user_name')) {
      await conn.query('ALTER TABLE `employees` ADD COLUMN `user_name` varchar(100) DEFAULT NULL');
    }
    if (!existingEmpCols.includes('role')) {
      await conn.query('ALTER TABLE `employees` ADD COLUMN `role` varchar(50) DEFAULT "employee"');
    }
    if (!existingEmpCols.includes('emp_status')) {
      await conn.query('ALTER TABLE `employees` ADD COLUMN `emp_status` varchar(10) NOT NULL DEFAULT "on"');
    }

    // Drop obsolete columns
    for (const col of existingEmpCols) {
      if (!keepEmpCols.includes(col)) {
        console.log(`Dropping obsolete column '${col}' from employees table...`);
        try {
          await conn.query(`ALTER TABLE \`employees\` DROP COLUMN \`${col}\``);
        } catch (dropErr) {
          console.warn(`Could not drop column '${col}':`, dropErr.message);
        }
      }
    }

    // 6. Create project_clients table if not exists
    console.log('Ensuring project_clients table exists...');
    await conn.query(`
      CREATE TABLE IF NOT EXISTS project_clients (
        project_id INT NOT NULL,
        client_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (project_id, client_id)
      )
    `);

    console.log('✔ Schema migration completed successfully!');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    conn.release();
    process.exit(0);
  }
}

runMigration();
