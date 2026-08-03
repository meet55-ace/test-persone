import pool from './db.js';

async function runMigration() {
  console.log('Starting notifications schema migration...');
  const conn = await pool.getConnection();

  try {
    // 1. Create notifications table
    console.log('Creating notifications table if not exists...');
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`notifications\` (
        \`id\` int(11) NOT NULL AUTO_INCREMENT,
        \`unique_code\` varchar(30) NOT NULL,
        \`user_id\` int(11) NOT NULL,
        \`title\` varchar(255) NOT NULL,
        \`message\` text NOT NULL,
        \`is_read\` tinyint(1) DEFAULT 0,
        \`created_at\` timestamp DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`idx_notifications_unique_code\` (\`unique_code\`),
        KEY \`idx_notifications_user\` (\`user_id\`),
        CONSTRAINT \`fk_notifications_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
    `);

    console.log('✔ Notifications schema migration completed successfully!');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    conn.release();
    process.exit(0);
  }
}

runMigration();
