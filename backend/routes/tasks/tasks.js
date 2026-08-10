import {
  Router
} from 'express';
import multer from 'multer';
import {
  CloudinaryStorage
} from "multer-storage-cloudinary";
import cloudinary from "../../config/cloudinary.js";
import pool from '../../db.js';
import {
  verifyToken,
  requireRole
} from '../../middleware/auth.js';
import {
  notifyAdmins,
  notifyTaskAssignees,
  notifyTaskClient
} from '../../helpers/notifications.js';
import {
  findEmployeeId,
  findIdByCode,
  makeUniqueCode
} from './projectHelpers.js';
import fs from 'fs';
import path from 'path';

const router = Router({
  mergeParams: true
});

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
    params: async (req, file) => ({
      folder: "hrm-system-doc/tasks",
      resource_type: "auto",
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

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});
const validStatuses = new Set(['open', 'pending', 'in_progress', 'closed']);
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
async function listId(code, projectId, conn) {
  if (!code) return null;
  const [r] = await conn.query('SELECT id FROM task_lists WHERE unique_code=? AND project_id=?', [code, projectId]);
  return r[0]?.id ?? null;
}
async function checkTaskAccess(req, res, next) {
  const {
    taskCode
  } = req.params;
  if (!taskCode) return next();
  try {
    const [rows] = await pool.query('SELECT t.id, t.project_id, p.client_id AS project_client_id, t.client_id AS task_client_id FROM tasks t JOIN projects p ON p.id = t.project_id WHERE t.unique_code = ? LIMIT 1',
      [taskCode]);
    if (rows.length === 0) return res.status(404).json({
      error: 'Task not found'
    });
    const task = rows[0];
    // Auth check for client: prevent cross-client access and internal task access
    if (req.user && req.user.role === 'client') {
      if (task.project_client_id !== req.user.client_id || task.task_client_id !== req.user.client_id) {
        return res.status(403).json({
          error: 'Forbidden: You do not have access to this task'
        });
      }
    }
    req.taskId = task.id;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to verify task access'
    });
  }
}
router.post('/', verifyToken, requireRole('admin', 'client', 'pm', 'project_manager', 'user', 'employee'), async (req, res) => {
  const {
    task_name,
    description,
    task_list_code,
    owner_code,
    assignee_codes,
    start_date,
    due_date,
    priority,
    status = 'open'
  } = req.body;
  if (!task_name) return res.status(400).json({
    error: 'Task name is required'
  });
  const finalStatus = status || 'open';
  if (!validStatuses.has(finalStatus)) return res.status(400).json({
    error: 'Invalid task status'
  });
  if (assignee_codes && !Array.isArray(assignee_codes)) return res.status(400).json({
    error: 'assignee_codes must be an array'
  });
  const conn = await pool.getConnection();
  try {
    const isClient = req.user.role === 'client';
    const list = await listId(task_list_code, req.projectId, conn);
    if (task_list_code && !list) return res.status(400).json({
      error: 'Task list not found'
    });
    let assigneeIds = [];
    if (isClient) {
      const [puRows] = await conn.query('SELECT DISTINCT employee_id FROM project_users WHERE project_id = ?', [req.projectId]);
      assigneeIds = puRows.map((r) => r.employee_id);
    } else {
      const codes = assignee_codes && Array.isArray(assignee_codes) ? [...new Set(assignee_codes)] : [];
      if (codes.length > 0) {
        const [rows] = await conn.query(`SELECT id, unique_code FROM employees WHERE unique_code IN (${codes.map(() => '?').join(',')})`, codes);
        if (rows.length !== codes.length) return res.status(400).json({
          error: 'One or more assignees not found'
        });
        assigneeIds = rows.map((r) => r.id);
      } else {
        const fallbackCodes = owner_code ? [owner_code] : [];
        if (fallbackCodes.length > 0) {
          const [rows] = await conn.query(`SELECT id, unique_code FROM employees WHERE unique_code IN (${fallbackCodes.map(() => '?').join(',')})`, fallbackCodes);
          assigneeIds = rows.map((r) => r.id);
        }
      }
    }
    const unique_code = makeUniqueCode();
    await conn.beginTransaction();
    const ownerId = assigneeIds[0] ?? null;
    const finalStartDate = toDate(start_date);
    const finalDueDate = toDate(due_date);
    const finalPriority = priority || 'none';
    const percentComplete = ['closed'].includes(finalStatus) ? 100 : 0;
    const finalClientId = isClient ? req.user.client_id : null;
    const [result] = await conn.query(`INSERT INTO tasks (unique_code,project_id,task_list_id,task_name,description,owner_id,start_date,due_date,priority,status,percent_complete,client_id) 
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [unique_code, req.projectId, list, task_name, description || null, ownerId, finalStartDate, finalDueDate, finalPriority, finalStatus, percentComplete, finalClientId]);
    if (assigneeIds.length) {
      await conn.query(`INSERT INTO task_assignees (task_id, employee_id) VALUES ${assigneeIds.map(() => '(?,?)').join(',')}`, assigneeIds.flatMap((empId) => [result.insertId, empId]));
      for (const empId of assigneeIds) {
        await conn.query('INSERT IGNORE INTO project_users (project_id, employee_id, project_role, portal_role) VALUES (?, ?, ?, ?)', [req.projectId, empId, 'Developer', 'Employee']);
      }
    }
    // Dispatch notifications
    if (isClient) {
      const [
        [proj]
      ] = await conn.query('SELECT name FROM projects WHERE id = ?', [req.projectId]);
      await notifyAdmins('New Client Task Request', `Client "${req.user.user_name}" has requested a new task "${task_name}" under project "${proj.name}".`, conn);
      if (assigneeIds.length) {
        await notifyTaskAssignees(result.insertId, 'New Task Assigned', `You have been assigned to client task "${task_name}".`, null, conn);
      }
    } else if (assigneeIds.length) {
      await notifyTaskAssignees(result.insertId, 'New Task Assigned', `You have been assigned to task "${task_name}".`, null, conn);
    }
    await conn.commit();
    try {
      const { notifyTaskCreated } = await import('../../helpers/emailNotifications.js');
      notifyTaskCreated(result.insertId, req.user);
    } catch (e) {
      console.error('Email notification failed for task creation:', e);
    }
    res.status(201).json({
      message: 'Task created successfully',
      task: {
        unique_code
      }
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({
      error: 'Failed to create task'
    });
  } finally {
    conn.release();
  }
});
router.get('/', verifyToken, async (req, res) => {
  try {
    let sql = `SELECT t.unique_code,t.task_name,tl.unique_code AS task_list_unique_code,tl.name AS task_list_name,
                      t.start_date,t.due_date,t.priority,t.status,t.percent_complete,
                      e.unique_code AS owner_unique_code,CONCAT(e.first_name,' ',e.last_name) AS owner_name,
                      t.id AS task_id, p.project_code, p.unique_code AS project_unique_code, p.name AS project_name,
                      cl.unique_code AS client_unique_code, cl.company_name AS client_company_name, CONCAT(cl.first_name, ' ', IFNULL(cl.last_name, '')) AS client_name,
                      u_cl.user_name AS client_username,
                      (SELECT CONCAT('[',GROUP_CONCAT(JSON_OBJECT('unique_code',emp.unique_code,'name',CONCAT(emp.first_name,' ',emp.last_name)) SEPARATOR ','),']')
                       FROM task_assignees ta JOIN employees emp ON emp.id=ta.employee_id WHERE ta.task_id=t.id) AS assignees_json
               FROM tasks t 
               JOIN projects p ON p.id = t.project_id
               LEFT JOIN task_lists tl ON tl.id=t.task_list_id 
               LEFT JOIN employees e ON e.id=t.owner_id 
               LEFT JOIN clients cl ON cl.id=t.client_id
               LEFT JOIN user u_cl ON u_cl.user_code = cl.unique_code
               WHERE t.project_id=?`;
    const params = [req.projectId];
    if (req.user.role === 'client') {
      sql += ' AND t.client_id = ?';
      params.push(req.user.client_id);
    } else if (req.user.user_type === 'user' && req.user.role !== 'pm' && req.user.role !== 'project_manager') {
      sql += ' AND t.id IN (SELECT ta.task_id FROM task_assignees ta WHERE ta.employee_id = (SELECT id FROM employees WHERE unique_code = ?))';
      params.push(req.user.user_code);
    }
    if (req.query.status) {
      if (!validStatuses.has(req.query.status)) return res.status(400).json({
        error: 'Invalid task status'
      });
      sql += ' AND t.status=?';
      params.push(req.query.status);
    }
    sql += ' ORDER BY t.id DESC';
    const [rows] = await pool.query(sql, params);
    const data = rows.map(({
      assignees_json,
      ...row
    }) => {
      let parsedAssignees = assignees_json ? JSON.parse(assignees_json) : [];
      let ownerName = row.owner_name;
      let clientName = row.client_name;
      let clientCompany = row.client_company_name;
      let clientUsername = row.client_username || row.client_name;

      if (req.user.role === 'client') {
        if (parsedAssignees.length > 0 || ownerName) {
          parsedAssignees = [{ unique_code: 'dev', name: 'Dev' }];
          ownerName = 'Dev';
        }
      } else if (req.user.role === 'employee' || req.user.user_type === 'user') {
        if (clientName || row.client_unique_code) {
          clientName = 'Client assign';
          clientCompany = null;
        }
      }

      return {
        ...row,
        client_name: clientName,
        client_company_name: clientCompany,
        client_username: clientUsername,
        owner_name: ownerName,
        assignees: parsedAssignees,
      };
    });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to fetch tasks'
    });
  }
});
router.get('/me', verifyToken, async (req, res) => {
  try {
    const userCode = req.user.user_code;
    const [empRows] = await pool.query('SELECT id FROM employees WHERE unique_code = ? LIMIT 1', [userCode]);
    const empId = empRows[0]?.id || 0;

    let query = '';
    let params = [];

    if (req.user.role === 'pm' || req.user.role === 'project_manager') {
      query = `SELECT DISTINCT t.unique_code, t.task_name, t.status, t.start_date, t.due_date, t.percent_complete,
                      p.unique_code AS project_unique_code, p.name AS project_name 
               FROM tasks t 
               JOIN projects p ON p.id = t.project_id 
               WHERE p.id IN (SELECT pu.project_id FROM project_users pu WHERE pu.employee_id = ?) OR p.owner_id = ?
               ORDER BY t.due_date ASC`;
      params = [empId, empId];
    } else {
      query = `SELECT DISTINCT t.unique_code, t.task_name, t.status, t.start_date, t.due_date, t.percent_complete,
                      p.unique_code AS project_unique_code, p.name AS project_name 
               FROM tasks t 
               JOIN projects p ON p.id = t.project_id 
               JOIN task_assignees ta ON ta.task_id = t.id
               WHERE ta.employee_id = ? 
               ORDER BY t.due_date ASC`;
      params = [empId];
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to fetch your tasks'
    });
  }
});
router.get('/:taskCode', verifyToken, checkTaskAccess, async (req, res) => {
  try {
    const id = req.taskId;
    const [
      [task]
    ] = await pool.query(`SELECT t.unique_code,t.task_name,t.description,t.start_date,t.due_date,t.priority,t.status,t.percent_complete,t.id AS task_id,
              p.project_code,p.unique_code AS project_unique_code,p.name AS project_name,
              tl.unique_code AS task_list_unique_code,tl.name AS task_list_name,
              e.unique_code AS owner_unique_code,CONCAT(e.first_name,' ',e.last_name) AS owner_name,
              cl.unique_code AS client_unique_code, cl.company_name AS client_company_name, CONCAT(cl.first_name, ' ', IFNULL(cl.last_name, '')) AS client_name,
              u_cl.user_name AS client_username
       FROM tasks t 
       JOIN projects p ON p.id=t.project_id 
       LEFT JOIN task_lists tl ON tl.id=t.task_list_id 
       LEFT JOIN employees e ON e.id=t.owner_id 
       LEFT JOIN clients cl ON cl.id=t.client_id
       LEFT JOIN user u_cl ON u_cl.user_code = cl.unique_code
       WHERE t.id=?`,
      [id]);
    const [files] = await pool.query('SELECT unique_code,file_name,file_path,uploaded_at FROM task_files WHERE task_id=?', [id]);
    let [assignees] = await pool.query(`SELECT e.unique_code, CONCAT(e.first_name,' ',e.last_name) AS name FROM task_assignees ta JOIN employees e ON e.id=ta.employee_id WHERE ta.task_id=? ORDER BY name`, [id]);
    
    let ownerName = task.owner_name;
    let clientName = task.client_name;
    let clientCompany = task.client_company_name;
    let clientUsername = task.client_username || task.client_name;

    if (req.user.role === 'client') {
      if (assignees.length > 0 || ownerName) {
        assignees = [{ unique_code: 'dev', name: 'Dev' }];
        ownerName = 'Dev';
      }
    } else if (req.user.role === 'employee' || req.user.user_type === 'user') {
      if (clientName || task.client_unique_code) {
        clientName = 'Client assign';
        clientCompany = null;
      }
    }

    res.json({
      ...task,
      client_name: clientName,
      client_company_name: clientCompany,
      client_username: clientUsername,
      owner_name: ownerName,
      files,
      assignees
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to fetch task details'
    });
  }
});
router.put('/:taskCode', verifyToken, requireRole('admin', 'client', 'user', 'employee', 'emp', 'pm', 'project_manager'), checkTaskAccess, async (req, res) => {
  const {
    task_name,
    description,
    task_list_code,
    owner_code,
    assignee_codes,
    start_date,
    due_date,
    priority,
    status,
    percent_complete
  } = req.body;
  if (status && !validStatuses.has(status)) return res.status(400).json({
    error: 'Invalid task status'
  });
  if (assignee_codes && !Array.isArray(assignee_codes)) return res.status(400).json({
    error: 'assignee_codes must be an array'
  });
  const conn = await pool.getConnection();
  try {
    const id = req.taskId;
    // Fetch current state
    const [
      [task]
    ] = await conn.query('SELECT project_id, status, priority, due_date, task_name, (SELECT COUNT(*) FROM task_assignees WHERE task_id = tasks.id) AS assignee_count FROM tasks WHERE id = ?',
      [id]);
    if (!task) return res.status(404).json({
      error: 'Task not found'
    });
    const [oldAssignees] = await conn.query(
      'SELECT e.unique_code FROM task_assignees ta JOIN employees e ON e.id = ta.employee_id WHERE ta.task_id = ?',
      [id]
    );
    const oldAssigneeCodes = oldAssignees.map(r => r.unique_code);
    const list = await listId(task_list_code, task.project_id, conn);
    if (task_list_code && !list) return res.status(400).json({
      error: 'Task list not found'
    });
    const isClient = req.user.role === 'client';
    if (isClient) {
      const [[taskOwner]] = await conn.query('SELECT client_id FROM tasks WHERE id = ?', [id]);
      if (!taskOwner || taskOwner.client_id !== req.user.client_id) {
        return res.status(403).json({
          error: 'Forbidden: You cannot modify this task because you did not add it'
        });
      }
    }
    const isEmployee = req.user.user_type === 'user' && req.user.role !== 'pm' && req.user.role !== 'project_manager';
    if (isEmployee) {
      // Check if employee is assigned to this task
      const [
        [isAssigned]
      ] = await conn.query('SELECT 1 FROM task_assignees WHERE task_id = ? AND employee_id = (SELECT id FROM employees WHERE unique_code = ?)',
        [id, req.user.user_code]);
      if (!isAssigned) {
        return res.status(403).json({
          error: 'Forbidden: You are not assigned to this task'
        });
      }
      await conn.beginTransaction();
      await conn.query('UPDATE tasks SET status = ?, percent_complete = ? WHERE id = ?',
        [status || task.status, percent_complete ?? (['closed'].includes(status) ? 100 : task.percent_complete), id]);
      // Notify Admin
      await notifyAdmins('Task Status Updated by Employee', `Employee "${req.user.user_name}" has updated task "${task.task_name}" status to "${status}".`, conn);
      await conn.commit();

      if (status && status !== task.status) {
        try {
          const { notifyTaskStatusChanged } = await import('../../helpers/emailNotifications.js');
          await notifyTaskStatusChanged(id, task.status, status, req.user);
        } catch (e) {
          console.error('Email status update failed:', e);
        }
      }

      return res.json({
        message: 'Task updated successfully'
      });
    }
    // Admin updates
    const codes = isClient ? null : (assignee_codes ? [...new Set(assignee_codes)] : (owner_code ? [owner_code] : null));
    let assigneeIds = null;
    if (codes) {
      if (codes.length) {
        const [rows] = await conn.query(`SELECT id, unique_code FROM employees WHERE unique_code IN (${codes.map(() => '?').join(',')})`, codes);
        if (rows.length !== codes.length) return res.status(400).json({
          error: 'One or more assignees not found'
        });
        assigneeIds = rows.map((r) => r.id);
      } else {
        assigneeIds = [];
      }
    }
    await conn.beginTransaction();
    const updateParams = [task_name, description || null, list, toDate(start_date), toDate(due_date), priority || 'none', status, percent_complete ?? (['closed'].includes(status) ? 100 : 0), id];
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
    // Trigger notification triggers for Admin workflow
    const wasPending = (task.status === 'pending' && task.assignee_count === 0);
    if (wasPending) {
      // Approved / Assigned: status set to open/pending with assignees
      if (status === 'open' && assigneeIds && assigneeIds.length > 0) {
        await notifyTaskClient(id, 'Task Approved', `Your task request "${task_name}" has been approved by the Admin.`, conn);
        await notifyTaskAssignees(id, 'New Task Assigned', `You have been assigned to task "${task_name}".`, null, conn);
      }
      // Rejected: status set to closed with no assignees
      else if (status === 'closed' && (!assigneeIds || assigneeIds.length === 0)) {
        await notifyTaskClient(id, 'Task Rejected', `Your task request "${task_name}" has been rejected by the Admin.`, conn);
      }
    } else {
      // Notify assignees of priority/due date updates
      if (priority && priority !== task.priority) {
        await notifyTaskAssignees(id, 'Task Priority Changed', `Priority for task "${task_name}" was updated to ${priority}.`, null, conn);
      }
      if (due_date && toDate(due_date) !== toDate(task.due_date)) {
        await notifyTaskAssignees(id, 'Task Due Date Changed', `Due date for task "${task_name}" was updated to ${toDate(due_date)}.`, null, conn);
      }
    }
    await conn.commit();
    try {
      const emailNotif = await import('../../helpers/emailNotifications.js');
      if (status && status !== task.status) {
        emailNotif.notifyTaskStatusChanged(id, task.status, status, req.user);
      }
      if (priority && priority !== task.priority) {
        emailNotif.notifyTaskPriorityChanged(id, task.priority, priority, req.user);
      }
      if (due_date && toDate(due_date) !== toDate(task.due_date)) {
        emailNotif.notifyTaskDueDateChanged(id, task.due_date, due_date, req.user);
      }
      if (codes) {
        const newlyAssigned = codes.filter(c => !oldAssigneeCodes.includes(c));
        if (newlyAssigned.length > 0) {
          emailNotif.notifyTaskAssigned(id, newlyAssigned);
        }
      }
    } catch (e) {
      console.error('Email notifications failed for task update:', e);
    }
    res.json({
      message: 'Task updated successfully'
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({
      error: 'Failed to update task'
    })
  } finally {
    conn.release()
  }
});
router.patch('/:taskCode/status', verifyToken, checkTaskAccess, async (req, res) => {
  const {
    status
  } = req.body;
  if (!validStatuses.has(status)) return res.status(400).json({
    error: 'status must be open, pending, in_progress, or closed'
  });
  try {
    const id = req.taskId;
    // Fetch task details for name and client notify
    const [
      [task]
    ] = await pool.query('SELECT task_name, status FROM tasks WHERE id = ?', [id]);
    if (!task) return res.status(404).json({
      error: 'Task not found'
    });
    // Validate employee assignment
    if (req.user.role === 'employee') {
      const [assigned] = await pool.query('SELECT 1 FROM task_assignees WHERE task_id = ? AND employee_id = ?', [id, req.user.employee_id]);
      if (assigned.length === 0) {
        return res.status(403).json({
          error: 'Forbidden: You are not assigned to this task'
        });
      }
    }
    const [r] = await pool.query('UPDATE tasks SET status=?,percent_complete=IF(? IN (\'closed\'),100,percent_complete) WHERE id=?', [status, status, id]);
    if (!r.affectedRows) return res.status(404).json({
      error: 'Task not found'
    });
    // Trigger notifications for status updates
    if (status !== task.status) {
      const userName = req.user.user_name;
      if (status === 'in_progress') {
        await notifyTaskClient(id, 'Task Started', `Work has started on task "${task.task_name}" by employee "${userName}".`);
        await notifyAdmins('Task Started', `Employee "${userName}" has started work on task "${task.task_name}".`);
      } else if (status === 'closed') {
        await notifyTaskClient(id, 'Task Completed', `Task "${task.task_name}" has been completed!`);
        await notifyAdmins('Task Completed', `Employee "${userName}" has completed task "${task.task_name}".`);
      } else {
        await notifyTaskClient(id, 'Task Status Updated', `Status of task "${task.task_name}" was updated to "${status}".`);
        await notifyAdmins('Task Status Updated', `User "${userName}" updated status of task "${task.task_name}" to "${status}".`);
      }
      try {
        const { notifyTaskStatusChanged } = await import('../../helpers/emailNotifications.js');
        notifyTaskStatusChanged(id, task.status, status, req.user);
      } catch (e) {
        console.error('Email status update failed:', e);
      }
    }
    res.json({
      message: 'Task status updated successfully'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to update task status'
    });
  }
});
router.delete('/:taskCode', verifyToken, requireRole('admin', 'client', 'pm', 'project_manager'), checkTaskAccess, async (req, res) => {
  const isClient = req.user.role === 'client';
  const id = req.taskId;
  try {
    const [
      [task]
    ] = await pool.query('SELECT status, task_name, (SELECT COUNT(*) FROM task_assignees WHERE task_id = tasks.id) AS assignee_count FROM tasks WHERE id = ?',
      [id]);
    if (!task) return res.status(404).json({
      error: 'Task not found'
    });
    if (isClient) {
      const [[taskOwner]] = await pool.query('SELECT client_id FROM tasks WHERE id = ?', [id]);
      if (!taskOwner || taskOwner.client_id !== req.user.client_id) {
        return res.status(403).json({
          error: 'Forbidden: You cannot delete this task because you did not add it'
        });
      }
      await notifyAdmins('Client Task Request Deleted', `Client "${req.user.user_name}" has deleted task request "${task.task_name}".`);
    }
    const [r] = await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
    if (!r.affectedRows) return res.status(404).json({
      error: 'Task not found'
    });
    res.json({
      message: 'Task deleted successfully'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to delete task'
    });
  }
});
router.post(
  "/:taskCode/files",
  verifyToken,
  checkTaskAccess,
  upload.single("file"),
  async (req, res) => {

    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded",
      });
    }

    try {

      const id = req.taskId;

      const unique_code = makeUniqueCode();

      // const file_path = req.file.path;
      console.log(req.file);

      const public_id = req.file.filename;
      const file_path = isCloudinaryConfigured
        ? req.file.path
        : `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      const resource_type = req.file.mimetype.startsWith("image/")
        ? "image"
        : req.file.mimetype.startsWith("video/")
          ? "video"
          : "raw";

      await pool.query(
        `
  INSERT INTO task_files
  (
    unique_code,
    task_id,
    file_name,
    file_path,
    public_id,
    resource_type
  )
  VALUES (?,?,?,?,?,?)
  `,
        [
          unique_code,
          id,
          req.file.originalname,
          file_path,
          public_id,
          resource_type,
        ]
      );

      // Send email notification for document upload
      try {
        const { notifyNewDocument } = await import('../../helpers/emailNotifications.js');
        notifyNewDocument(id, req.file.originalname, req.user);
      } catch (e) {
        console.error('Email document upload notification failed:', e);
      }

      res.status(201).json({
        message: "File uploaded successfully",
        file: {
          unique_code,
          file_name: req.file.originalname,
          file_path,
        },
      });

    } catch (err) {
      console.error("UPLOAD ERROR:");
      console.error(err);
      console.error(err.stack);

      res.status(500).json({
        error: err.message,
      });
    }
  }
);
router.delete(
  "/:taskCode/files/:fileCode",
  verifyToken,
  requireRole("admin", "employee", "pm", "user"),
  checkTaskAccess,
  async (req, res) => {
    try {

      const [[file]] = await pool.query(
        `
        SELECT public_id, resource_type
        FROM task_files
        WHERE unique_code = ?
        `,
        [req.params.fileCode]
      );

      if (!file) {
        return res.status(404).json({
          error: "File not found",
        });
      }

      if (isCloudinaryConfigured) {
        if (file.public_id) {
          await cloudinary.uploader.destroy(
            file.public_id,
            {
              resource_type: file.resource_type || "image",
            }
          );
        }
      } else {
        try {
          if (file.public_id) {
            const localPath = path.join('uploads', file.public_id);
            if (fs.existsSync(localPath)) {
              fs.unlinkSync(localPath);
            }
          }
        } catch (unlinkErr) {
          console.error('Failed to delete local file:', unlinkErr);
        }
      }

      await pool.query(
        `
        DELETE FROM task_files
        WHERE unique_code = ?
        `,
        [req.params.fileCode]
      );

      return res.json({
        message: "File deleted successfully",
      });

    } catch (err) {

      console.error(err);

      return res.status(500).json({
        error: err.message,
      });

    }
  }
);
router.get('/:taskCode/comments', verifyToken, checkTaskAccess, async (req, res) => {
  try {
    const id = req.taskId;
    const [rows] = await pool.query(`SELECT tc.unique_code, tc.comment_text, tc.created_at, tc.client_id, tc.employee_id,
              COALESCE(e.unique_code, cl.unique_code) AS employee_code,
              COALESCE(CONCAT(e.first_name, ' ', e.last_name), CONCAT(cl.first_name, ' ', cl.last_name), 'System') AS employee_name
       FROM task_comments tc
       LEFT JOIN employees e ON e.id = tc.employee_id
       LEFT JOIN clients cl ON cl.id = tc.client_id
       WHERE tc.task_id = ?
       ORDER BY tc.created_at DESC`,
      [id]);

    const formatted = rows.map((r) => {
      let name = r.employee_name;
      if ((req.user.role === 'employee' || req.user.user_type === 'user') && r.client_id) {
        name = 'Client assign';
      } else if (req.user.role === 'client' && r.employee_id) {
        name = 'Dev';
      }
      return {
        unique_code: r.unique_code,
        comment_text: r.comment_text,
        created_at: r.created_at,
        employee_code: r.employee_code,
        employee_name: name,
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to fetch comments'
    });
  }
});
router.post('/:taskCode/comments', verifyToken, checkTaskAccess, async (req, res) => {
  const {
    comment_text
  } = req.body;
  if (!comment_text) return res.status(400).json({
    error: 'Comment text is required'
  });
  try {
    const id = req.taskId;
    const unique_code = makeUniqueCode();
    if (req.user.role === 'client') {
      await pool.query(`INSERT INTO task_comments (unique_code, task_id, comment_text, employee_id, client_id) VALUES (?, ?, ?, NULL, ?)`,
        [unique_code, id, comment_text, req.user.client_id]);
    } else {
      const employeeId = await findEmployeeId(req.user.user_code);
      if (!employeeId) return res.status(400).json({
        error: 'Employee profile not found'
      });
      await pool.query(`INSERT INTO task_comments (unique_code, task_id, comment_text, employee_id, client_id) VALUES (?, ?, ?, ?, NULL)`,
        [unique_code, id, comment_text, employeeId]);
    }
    const [
      [taskInfo]
    ] = await pool.query('SELECT task_name FROM tasks WHERE id = ?', [id]);
    const taskName = taskInfo?.task_name || 'Task';
    const userName = req.user.user_name;
    if (req.user.role === 'client') {
      await notifyAdmins('Client Comment on Task', `Client "${userName}" commented on task "${taskName}".`);
      await notifyTaskAssignees(id, 'Client Comment on Task', `Client "${userName}" commented on task "${taskName}".`);
    } else if (req.user.role === 'employee') {
      await notifyAdmins('Employee Comment on Task', `Employee "${userName}" commented on task "${taskName}".`);
      await notifyTaskClient(id, 'Employee Comment on Task', `Employee "${userName}" commented on task "${taskName}".`);
      await notifyTaskAssignees(id, 'Employee Comment on Task', `Employee "${userName}" commented on task "${taskName}".`, req.user.id);
    } else if (req.user.user_type === 'admin') {
      await notifyTaskClient(id, 'Admin Comment on Task', `Admin "${userName}" commented on task "${taskName}".`);
      await notifyTaskAssignees(id, 'Admin Comment on Task', `Admin "${userName}" commented on task "${taskName}".`);
    }
    try {
      const { notifyNewComment } = await import('../../helpers/emailNotifications.js');
      notifyNewComment(id, comment_text, req.user);
    } catch (e) {
      console.error('Email comment notification failed:', e);
    }
    res.status(201).json({
      message: 'Comment added successfully',
      comment: {
        unique_code
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Failed to add comment'
    });
  }
});
export default router;