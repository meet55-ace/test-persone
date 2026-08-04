import pool from './db.js';

async function run() {
  try {
    const status = 'all';
    const conditions = ['1=1'];
    const params = [];
    const fromClause = `FROM tasks t LEFT JOIN projects p ON p.id=t.project_id LEFT JOIN task_lists tl ON tl.id=t.task_list_id LEFT JOIN employees e ON e.id=t.owner_id WHERE ${conditions.join(' AND ')}`;

    const [rows] = await pool.query(
      `SELECT t.unique_code,t.task_name,p.unique_code AS project_unique_code,p.name AS project_name,
        tl.unique_code AS task_list_unique_code,tl.name AS task_list_name,
        t.start_date,t.due_date,t.priority,t.status,t.percent_complete,
        e.unique_code AS owner_unique_code,CONCAT(e.first_name,' ',e.last_name) AS owner_name
       ${fromClause} ORDER BY t.due_date ASC LIMIT 20 OFFSET 0`,
      params
    );
    console.log('Results count:', rows.length);
    console.log(rows.map(r => ({ code: r.unique_code, name: r.task_name, status: r.status, project: r.project_name })));
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}
run();
