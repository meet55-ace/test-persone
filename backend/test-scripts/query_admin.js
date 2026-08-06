import pool from '../db.js';

(async ()=>{
  try{
    const [rows] = await pool.query("SELECT id,user_code,user_name,email,user_type FROM user WHERE email = ? OR user_name = ?", ['admin@hrm.com','admin']);
    console.log(JSON.stringify(rows, null, 2));
    process.exit(0);
  }catch(err){
    console.error(err);
    process.exit(2);
  }
})();
