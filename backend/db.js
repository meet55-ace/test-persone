// db.js
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',        // your XAMPP MySQL password (usually empty by default)
  database: 'hrm_db',
  waitForConnections: true,
  connectionLimit: 10,
});

export default pool;