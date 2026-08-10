import { Router } from 'express';
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../../config/cloudinary.js';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';
import { makeUniqueCode, findEmployeeId } from './projectHelpers.js';
import fs from 'fs';
import path from 'path';

const router = Router({ mergeParams: true });

const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_CLOUD_NAME !== 'hrm-system' && 
  process.env.CLOUDINARY_CLOUD_NAME !== '' &&
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET;

let storage;

if (isCloudinaryConfigured) {
  storage = new CloudinaryStorage({
    cloudinary,
    params: async () => ({
      folder: 'hrm-system-doc',
      resource_type: 'auto',
      public_id: `${Date.now()}-${makeUniqueCode()}`,
    }),
  });
} else {
  const uploadDir = path.resolve('uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads');
    },
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${makeUniqueCode()}-${file.originalname}`);
    }
  });
}

const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });

router.get('/', verifyToken, async (req, res) => {
  try {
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
      (a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime()
    );

    res.json(allDocs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

router.post(
  '/',
  verifyToken,
  requireRole('admin', 'client', 'pm', 'project_manager', 'user', 'employee'),
  upload.single('file'),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
      });
    }

    try {
      const unique_code = makeUniqueCode();
      const file_path = isCloudinaryConfigured
        ? req.file.path
        : `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      const public_id = req.file.filename;
      const resource_type =
        req.file.mimetype.startsWith('image/')
          ? 'image'
          : req.file.mimetype.startsWith('video/')
            ? 'video'
            : 'raw';

      let employeeId = null;
      if (req.user && req.user.user_code) {
        employeeId = await findEmployeeId(req.user.user_code);
      }

      await pool.query(
        `INSERT INTO project_documents
        (
          unique_code,
          project_id,
          file_name,
          file_path,
          public_id,
          resource_type,
          uploaded_by
        )
        VALUES (?,?,?,?,?,?,?)`,
        [
          unique_code,
          req.projectId,
          req.file.originalname,
          file_path,
          public_id,
          resource_type,
          employeeId,
        ]
      );

      res.status(201).json({
        message: 'Document uploaded successfully',
        document: {
          unique_code,
          file_name: req.file.originalname,
          file_path,
        },
      });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        error: err.message,
      });
    }
  }
);

router.delete(
  '/:documentCode',
  verifyToken,
  requireRole('admin', 'client', 'pm', 'project_manager', 'user', 'employee'),
  async (req, res) => {
    try {
      const [[document]] = await pool.query(
        `SELECT public_id, resource_type
         FROM project_documents
         WHERE unique_code=? AND project_id=?`,
        [req.params.documentCode, req.projectId]
      );

      if (!document) {
        return res.status(404).json({
          error: 'Document not found',
        });
      }

      console.log('DOCUMENT :', document);

      if (isCloudinaryConfigured) {
        if (document.public_id) {
          const result = await cloudinary.uploader.destroy(
            document.public_id,
            {
              resource_type: document.resource_type || 'image',
            }
          );

          console.log('CLOUDINARY RESULT :', result);

          if (
            result.result !== 'ok' &&
            result.result !== 'not found'
          ) {
            return res.status(500).json({
              error: 'Cloudinary delete failed',
              cloudinary: result,
            });
          }
        }
      } else {
        try {
          if (document.public_id) {
            const localPath = path.join('uploads', document.public_id);
            if (fs.existsSync(localPath)) {
              fs.unlinkSync(localPath);
            }
          }
        } catch (unlinkErr) {
          console.error('Failed to delete local document:', unlinkErr);
        }
      }

      const [deleted] = await pool.query(
        `DELETE FROM project_documents
         WHERE unique_code=? AND project_id=?`,
        [req.params.documentCode, req.projectId]
      );

      if (!deleted.affectedRows) {
        return res.status(404).json({
          error: 'Document not found',
        });
      }

      res.json({
        message: 'Document deleted successfully',
      });
    } catch (err) {
      console.error('DELETE ERROR');
      console.error(err);

      res.status(500).json({
        error: err.message,
        stack: err.stack,
      });
    }
  }
);

export default router;