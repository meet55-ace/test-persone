import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

console.log({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
  passwordLength: process.env.DB_PASSWORD?.length,
});

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "hrm_db",

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
});

// Test database connection
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log("MySQL Database Connected Successfully");
    connection.release();
  } catch (err) {
    console.error("Database Connection Failed");
    console.error(err.message);
  }
})();

export default pool;
