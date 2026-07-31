import { Router } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';
import { findEmployeeId, findIdByCode, makeUniqueCode } from './projectHelpers.js';

const router = Router({ mergeParams: true });
const uploadDir = path.resolve('uploads/tasks');
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ storage: multer.diskStorage({ destination: uploadDir, filename: (req, file, cb) => cb(null, `${Date.now()}-${makeUniqueCode()}${path.extname(file.originalname)}`) }), limits: { fileSize: 20 * 1024 * 1024 } });
const validStatuses = new Set(['open', 'pending', 'in_progress', 'completed', 'closed']);
// MySQL DATE column expects YYYY-MM-DD. If the frontend sends a UTC ISO
// timestamp for an IST calendar date (e.g. "2026-07-31T18:30:00.000Z" for
// 1 Aug 2026 00:00 IST), slicing the raw string gives the WRONG date
// (31 Jul instead of 1 Aug) because IST is UTC+5:30. Shift by the IST
// offset first, then take the date part, so the calendar day is correct.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const toDate = (value) => {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value; // already a plain date, no shift needed
  const d = new Date(value);
  if (isNaN(d.getTime())) return null;
  return new Date(d.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
};
const taskId = (code, conn = pool) => findIdByCode('tasks', code, conn);
async function listId(code, projectId, conn) { if (!code) return null; const [r] = await conn.query('SELECT id FROM task_lists WHERE unique_code=? AND project_id=?', [code, projectId]); return r[0]?.id ?? null; }

router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { task_name, description, task_list_code, owner_code, assignee_codes, start_date, due_date, priority, status = 'open' } = req.body;
  if (!task_name) return res.status(400).json({ error: 'Task name is required' });
  if (!validStatuses.has(status)) return res.status(400).json({ error: 'Invalid task status' });
  if (assignee_codes && !Array.isArray(assignee_codes)) return res.status(400).json({ error: 'assignee_codes must be an array' });
  const conn = await pool.getConnection();
  try {
    const list = await listId(task_list_code, req.projectId, conn); if (task_list_code && !list) return res.status(400).json({ error: 'Task list not found' });

    // assignee_codes (multi-assign) takes precedence; owner_code stays supported for backward compatibility.
    const codes = [...new Set(assignee_codes?.length ? assignee_codes : (owner_code ? [owner_code] : []))];
    let assigneeIds = [];
    if (codes.length) {
      const [rows] = await conn.query(`SELECT id, unique_code FROM employees WHERE unique_code IN (${codes.map(() => '?').join(',')})`, codes);
      if (rows.length !== codes.length) return res.status(400).json({ error: 'One or more assignees not found' });
      assigneeIds = rows.map((r) => r.id);
    }

    const unique_code = makeUniqueCode();
    await conn.beginTransaction();
    const [result] = await conn.query(`INSERT INTO tasks (unique_code,project_id,task_list_id,task_name,description,owner_id,start_date,due_date,priority,status,percent_complete) VALUES (?,?,?,?,?,?,?,?,?,?,?)`, [unique_code, req.projectId, list, task_name, description || null, assigneeIds[0] ?? null, toDate(start_date), toDate(due_date), priority || 'none', status, ['completed', 'closed'].includes(status) ? 100 : 0]);
    if (assigneeIds.length) {
      await conn.query(`INSERT INTO task_assignees (task_id, employee_id) VALUES ${assigneeIds.map(() => '(?,?)').join(',')}`, assigneeIds.flatMap((empId) => [result.insertId, empId]));
      for (const empId of assigneeIds) {
        await conn.query('INSERT IGNORE INTO project_users (project_id, employee_id, project_role, portal_role) VALUES (?, ?, ?, ?)', [req.projectId, empId, 'Developer', 'Employee']);
      }
    }
    await conn.commit();
    res.status(201).json({ message: 'Task created successfully', task: { unique_code } });
  } catch (err) { await conn.rollback(); console.error(err); res.status(500).json({ error: 'Failed to create task' }); } finally { conn.release(); }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    let sql = `SELECT t.unique_code,t.task_name,tl.unique_code AS task_list_unique_code,tl.name AS task_list_name,
                      t.start_date,t.due_date,t.priority,t.status,t.percent_complete,
                      e.unique_code AS owner_unique_code,CONCAT(e.first_name,' ',e.last_name) AS owner_name,
                      t.id AS task_id, p.project_code,
                      (SELECT CONCAT('[',GROUP_CONCAT(JSON_OBJECT('unique_code',emp.unique_code,'name',CONCAT(emp.first_name,' ',emp.last_name)) SEPARATOR ','),']')
                       FROM task_assignees ta JOIN employees emp ON emp.id=ta.employee_id WHERE ta.task_id=t.id) AS assignees_json
               FROM tasks t 
               JOIN projects p ON p.id = t.project_id
               LEFT JOIN task_lists tl ON tl.id=t.task_list_id 
               LEFT JOIN employees e ON e.id=t.owner_id 
               WHERE t.project_id=?`;
    const params = [req.projectId];
    if (req.query.status) {
      if (!validStatuses.has(req.query.status)) return res.status(400).json({ error: 'Invalid task status' });
      sql += ' AND t.status=?';
      params.push(req.query.status);
    }
    sql += ' ORDER BY t.id DESC';
    const [rows] = await pool.query(sql, params);
    const data = rows.map(({ assignees_json, ...row }) => ({
      ...row,
      assignees: assignees_json ? JSON.parse(assignees_json) : [],
    }));
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});
router.get('/me', verifyToken, async (req,res) => { try { const [rows] = await pool.query('SELECT t.unique_code,t.task_name,t.status,t.start_date,t.due_date,p.unique_code AS project_unique_code,p.name AS project_name FROM tasks t JOIN projects p ON p.id=t.project_id WHERE t.owner_id=? ORDER BY t.start_date DESC', [req.user.employee_id]); res.json(rows); } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch your tasks' }); } });
router.get('/:taskCode', verifyToken, async (req,res) => { try { const id = await taskId(req.params.taskCode); if (!id) return res.status(404).json({ error: 'Task not found' }); const [[task]] = await pool.query(`SELECT t.unique_code,t.task_name,t.description,t.start_date,t.due_date,t.priority,t.status,t.percent_complete,t.id AS task_id,p.project_code,p.unique_code AS project_unique_code,p.name AS project_name,tl.unique_code AS task_list_unique_code,tl.name AS task_list_name,e.unique_code AS owner_unique_code,CONCAT(e.first_name,' ',e.last_name) AS owner_name FROM tasks t JOIN projects p ON p.id=t.project_id LEFT JOIN task_lists tl ON tl.id=t.task_list_id LEFT JOIN employees e ON e.id=t.owner_id WHERE t.id=?`, [id]); const [files] = await pool.query('SELECT unique_code,file_name,file_path,uploaded_at FROM task_files WHERE task_id=?', [id]); const [assignees] = await pool.query(`SELECT e.unique_code, CONCAT(e.first_name,' ',e.last_name) AS name FROM task_assignees ta JOIN employees e ON e.id=ta.employee_id WHERE ta.task_id=? ORDER BY name`, [id]); res.json({ ...task, files, assignees }); } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch task details' }); } });
router.put('/:taskCode', verifyToken, requireRole('admin'), async (req,res) => { const { task_name,description,task_list_code,owner_code,assignee_codes,start_date,due_date,priority,status,percent_complete }=req.body; if (!validStatuses.has(status)) return res.status(400).json({ error: 'Invalid task status' }); if (assignee_codes && !Array.isArray(assignee_codes)) return res.status(400).json({ error: 'assignee_codes must be an array' }); const conn=await pool.getConnection(); try { const id=await taskId(req.params.taskCode,conn); if(!id)return res.status(404).json({error:'Task not found'}); const [[task]]=await conn.query('SELECT project_id FROM tasks WHERE id=?',[id]); const list=await listId(task_list_code,task.project_id,conn); if(task_list_code&&!list)return res.status(400).json({error:'Task list not found'});

  // assignee_codes (multi-assign) takes precedence; owner_code stays supported for backward compatibility.
  const codes = assignee_codes ? [...new Set(assignee_codes)] : (owner_code ? [owner_code] : null);
  let assigneeIds = null;
  if (codes) {
    if (codes.length) {
      const [rows] = await conn.query(`SELECT id, unique_code FROM employees WHERE unique_code IN (${codes.map(() => '?').join(',')})`, codes);
      if (rows.length !== codes.length) return res.status(400).json({ error: 'One or more assignees not found' });
      assigneeIds = rows.map((r) => r.id);
    } else {
      assigneeIds = [];
    }
  }

  await conn.beginTransaction();
  const updateParams = [task_name, description || null, list, toDate(start_date), toDate(due_date), priority || 'none', status, percent_complete ?? (['completed', 'closed'].includes(status) ? 100 : 0), id];
  if (assigneeIds !== null) {
    await conn.query('UPDATE tasks SET task_name=?,description=?,task_list_id=?,start_date=?,due_date=?,priority=?,status=?,percent_complete=?,owner_id=? WHERE id=?', [...updateParams.slice(0, 8), assigneeIds[0] ?? null, id]);
  } else {
    await conn.query('UPDATE tasks SET task_name=?,description=?,task_list_id=?,start_date=?,due_date=?,priority=?,status=?,percent_complete=? WHERE id=?', updateParams);
  }
  if (assigneeIds !== null) {
    await conn.query('DELETE FROM task_assignees WHERE task_id=?', [id]);
    if (assigneeIds.length) {
      await conn.query(`INSERT INTO task_assignees (task_id, employee_id) VALUES ${assigneeIds.map(() => '(?,?)').join(',')}`, assigneeIds.flatMap((empId) => [id, empId]));
      for (const empId of assigneeIds) {
        await conn.query('INSERT IGNORE INTO project_users (project_id, employee_id, project_role, portal_role) VALUES (?, ?, ?, ?)', [task.project_id, empId, 'Developer', 'Employee']);
      }
    }
  }
  await conn.commit();
  res.json({message:'Task updated successfully'}); } catch(err){await conn.rollback();console.error(err);res.status(500).json({error:'Failed to update task'})} finally{conn.release()} });
router.patch('/:taskCode/status', verifyToken, async(req,res)=>{const {status}=req.body;if(!validStatuses.has(status))return res.status(400).json({error:'status must be open, pending, in_progress, completed, or closed'});try{const[r]=await pool.query('UPDATE tasks SET status=?,percent_complete=IF(? IN (\'completed\',\'closed\'),100,percent_complete) WHERE unique_code=?',[status,status,req.params.taskCode]);if(!r.affectedRows)return res.status(404).json({error:'Task not found'});res.json({message:'Task status updated successfully'});}catch(err){console.error(err);res.status(500).json({error:'Failed to update task status'})}});
router.delete('/:taskCode',verifyToken,requireRole('admin'),async(req,res)=>{try{const[r]=await pool.query('DELETE FROM tasks WHERE unique_code=?',[req.params.taskCode]);if(!r.affectedRows)return res.status(404).json({error:'Task not found'});res.json({message:'Task deleted successfully'});}catch(err){console.error(err);res.status(500).json({error:'Failed to delete task'})}});
router.post('/:taskCode/files',verifyToken,requireRole('admin'),upload.single('file'),async(req,res)=>{if(!req.file)return res.status(400).json({error:'No file uploaded'});try{const id=await taskId(req.params.taskCode);if(!id)return res.status(404).json({error:'Task not found'});const unique_code=makeUniqueCode();const file_path=`/uploads/tasks/${req.file.filename}`;await pool.query('INSERT INTO task_files (unique_code,task_id,file_name,file_path) VALUES (?,?,?,?)',[unique_code,id,req.file.originalname,file_path]);res.status(201).json({message:'File uploaded successfully',file:{unique_code,file_name:req.file.originalname,file_path}});}catch(err){console.error(err);res.status(500).json({error:'Failed to upload file'})}});
router.delete('/:taskCode/files/:fileCode',verifyToken,requireRole('admin'),async(req,res)=>{try{const[[file]]=await pool.query('SELECT f.file_path FROM task_files f JOIN tasks t ON t.id=f.task_id WHERE f.unique_code=? AND t.unique_code=?',[req.params.fileCode,req.params.taskCode]);if(!file)return res.status(404).json({error:'File not found'});await pool.query('DELETE FROM task_files WHERE unique_code=?',[req.params.fileCode]);fs.unlink(path.resolve(`.${file.file_path}`),()=>{});res.json({message:'File removed successfully'});}catch(err){console.error(err);res.status(500).json({error:'Failed to remove file'})}});

router.get('/:taskCode/comments', verifyToken, async (req, res) => {
  try {
    const id = await taskId(req.params.taskCode);
    if (!id) return res.status(404).json({ error: 'Task not found' });
    const [rows] = await pool.query(
      `SELECT tc.unique_code, tc.comment_text, tc.created_at, e.unique_code AS employee_code, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
       FROM task_comments tc
       JOIN employees e ON e.id = tc.employee_id
       WHERE tc.task_id = ?
       ORDER BY tc.created_at DESC`,
      [id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

router.post('/:taskCode/comments', verifyToken, async (req, res) => {
  const { comment_text } = req.body;
  if (!comment_text) return res.status(400).json({ error: 'Comment text is required' });
  try {
    const id = await taskId(req.params.taskCode);
    if (!id) return res.status(404).json({ error: 'Task not found' });
    const employeeId = await findEmployeeId(req.user.user_code);
    if (!employeeId) return res.status(400).json({ error: 'Employee profile not found' });
    const unique_code = makeUniqueCode();
    await pool.query(
      `INSERT INTO task_comments (unique_code, task_id, comment_text, employee_id) VALUES (?, ?, ?, ?)`,
      [unique_code, id, comment_text, employeeId]
    );
    res.status(201).json({ message: 'Comment added successfully', comment: { unique_code } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

export default router;
