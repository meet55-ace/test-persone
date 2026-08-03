import { Router } from 'express'; import multer from 'multer'; import fs from 'fs'; import path from 'path'; import pool from '../../db.js'; import { verifyToken, requireRole } from '../../middleware/auth.js'; import { makeUniqueCode } from './projectHelpers.js';
const router=Router({mergeParams:true}); const uploadDir=path.resolve('uploads/documents'); fs.mkdirSync(uploadDir,{recursive:true}); const upload=multer({storage:multer.diskStorage({destination:uploadDir,filename:(req,file,cb)=>cb(null,`${Date.now()}-${makeUniqueCode()}${path.extname(file.originalname)}`)}),limits:{fileSize:20*1024*1024}});
router.get('/',verifyToken,async(req,res)=>{try{
  const [projectDocs] = await pool.query(
    `SELECT d.unique_code, d.file_name, d.file_path, d.uploaded_at,
            'project' AS source, NULL AS task_name, NULL AS task_unique_code,
            e.unique_code AS uploaded_by_code, CONCAT(e.first_name,' ',e.last_name) AS uploaded_by_name 
     FROM project_documents d 
     LEFT JOIN employees e ON e.id=d.uploaded_by 
     WHERE d.project_id=?`,
    [req.projectId]
  );
  
  let taskDocsList = [];
  if (req.user.role === 'client') {
    const [clientTaskDocs] = await pool.query(
      `SELECT tf.unique_code, tf.file_name, tf.file_path, NULL AS mime_type, NULL AS file_size, tf.uploaded_at,
              'task' AS source, t.task_name, t.unique_code AS task_unique_code,
              NULL AS uploaded_by_code, NULL AS uploaded_by_name
       FROM task_files tf
       JOIN tasks t ON t.id=tf.task_id
       WHERE t.project_id=? AND t.client_id=?`,
      [req.projectId, req.user.client_id]
    );
    taskDocsList = clientTaskDocs;
  } else {
    const [allTaskDocs] = await pool.query(
      `SELECT tf.unique_code, tf.file_name, tf.file_path, NULL AS mime_type, NULL AS file_size, tf.uploaded_at,
              'task' AS source, t.task_name, t.unique_code AS task_unique_code,
              NULL AS uploaded_by_code, NULL AS uploaded_by_name
       FROM task_files tf
       JOIN tasks t ON t.id=tf.task_id
       WHERE t.project_id=?`,
      [req.projectId]
    );
    taskDocsList = allTaskDocs;
  }

  const allDocs = [...projectDocs, ...taskDocsList].sort(
    (a,b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime()
  );

  res.json(allDocs);
}catch(err){console.error(err);res.status(500).json({error: err.message, stack: err.stack})}});
router.post('/',verifyToken,requireRole('admin'),upload.single('file'),async(req,res)=>{if(!req.file)return res.status(400).json({error:'No file uploaded'});try{const unique_code=makeUniqueCode();const file_path=`/uploads/documents/${req.file.filename}`;await pool.query('INSERT INTO project_documents (unique_code,project_id,file_name,file_path,uploaded_by) VALUES (?,?,?,?,?)',[unique_code,req.projectId,req.file.originalname,file_path,req.user.employee_id||null]);res.status(201).json({message:'Document uploaded successfully',document:{unique_code,file_name:req.file.originalname,file_path}})}catch(err){console.error(err);res.status(500).json({error:'Failed to upload document'})}});
router.delete('/:documentCode',verifyToken,requireRole('admin'),async(req,res)=>{try{const[r]=await pool.query('DELETE FROM project_documents WHERE unique_code=? AND project_id=?',[req.params.documentCode,req.projectId]);if(!r.affectedRows)return res.status(404).json({error:'Document not found'});res.json({message:'Document deleted successfully'})}catch(err){console.error(err);res.status(500).json({error:'Failed to delete document'})}});
export default router;
