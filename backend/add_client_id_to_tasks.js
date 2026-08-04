import pool from './db.js';

async function runMigration() {
  console.log('Starting migration to add client_id to tasks...');
  const conn = await pool.getConnection();

  try {
    const [cols] = await conn.query('DESCRIBE `tasks`');
    const fieldNames = cols.map(c => c.Field);

    if (!fieldNames.includes('client_id')) {
      console.log('Adding client_id column to tasks table...');
      await conn.query('ALTER TABLE `tasks` ADD COLUMN `client_id` int(11) DEFAULT NULL');
      console.log('Adding foreign key constraint for client_id in tasks...');
      await conn.query('ALTER TABLE `tasks` ADD CONSTRAINT `fk_tasks_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE SET NULL');
    }

    console.log('✔ Migration completed successfully!');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    conn.release();
    process.exit(0);
  }
}

runMigration();
