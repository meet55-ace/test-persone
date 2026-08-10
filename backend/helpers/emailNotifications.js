import pool from '../db.js';
import { sendEmail } from './email.js';
import dotenv from 'dotenv';

dotenv.config();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Helper to format dates
function formatDate(dateVal) {
  if (!dateVal) return 'None';
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return dateVal;
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

// 1. Employee/Client Added to a Project
export async function notifyProjectUserAdded(projectUniqueCode, employeeCodes, conn = pool) {
  try {
    const [[project]] = await conn.query('SELECT id, name FROM projects WHERE unique_code = ?', [projectUniqueCode]);
    if (!project) return;

    if (!Array.isArray(employeeCodes) || employeeCodes.length === 0) return;

    const [employees] = await conn.query(
      `SELECT e.first_name, e.last_name, e.email 
       FROM employees e 
       WHERE e.unique_code IN (${employeeCodes.map(() => '?').join(',')})`,
      employeeCodes
    );

    for (const emp of employees) {
      const empName = `${emp.first_name} ${emp.last_name || ''}`.trim();
      const subject = `You have been added to the project: ${project.name}`;
      const viewLink = `${FRONTEND_URL}/projects/view/${projectUniqueCode}`;

      const html = `
        <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
          <p>Hi ${empName},</p>
          <p>You have been added to the project <strong>${project.name}</strong>.</p>
          <p>You can now view the project, its tasks, and collaborate with the team.</p>
          <p>Project: <strong>${project.name}</strong></p>
          <p style="margin-top: 24px; margin-bottom: 24px;">
            <a href="${viewLink}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Project</a>
          </p>
          <p>Thanks,<br/>Persone</p>
        </div>
      `;

      await sendEmail({ to: emp.email, subject, html });
    }
  } catch (err) {
    console.error('Failed to notify project users added:', err);
  }
}

export async function notifyProjectClientAdded(projectUniqueCode, clientCodes, conn = pool) {
  try {
    const [[project]] = await conn.query('SELECT id, name FROM projects WHERE unique_code = ?', [projectUniqueCode]);
    if (!project) return;

    if (!Array.isArray(clientCodes) || clientCodes.length === 0) return;

    const [clients] = await conn.query(
      `SELECT c.first_name, c.last_name, u.email 
       FROM clients c 
       JOIN user u ON u.user_code = c.unique_code
       WHERE c.unique_code IN (${clientCodes.map(() => '?').join(',')})`,
      clientCodes
    );

    for (const cli of clients) {
      const cliName = `${cli.first_name} ${cli.last_name || ''}`.trim();
      const subject = `You have been added to the project: ${project.name}`;
      const viewLink = `${FRONTEND_URL}/projects/view/${projectUniqueCode}`;

      const html = `
        <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
          <p>Hi ${cliName},</p>
          <p>You have been added to the project <strong>${project.name}</strong>.</p>
          <p>You can now view the project, its tasks, and collaborate with the team.</p>
          <p>Project: <strong>${project.name}</strong></p>
          <p style="margin-top: 24px; margin-bottom: 24px;">
            <a href="${viewLink}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Project</a>
          </p>
          <p>Thanks,<br/>Persone</p>
        </div>
      `;

      await sendEmail({ to: cli.email, subject, html });
    }
  } catch (err) {
    console.error('Failed to notify project clients added:', err);
  }
}

// Helper to get admins
async function getAdmins(conn) {
  const [rows] = await conn.query("SELECT email, first_name, last_name, user_name FROM user WHERE user_type = 'admin'");
  return rows;
}

// Helper to get task details
async function getTaskDetails(taskId, conn) {
  const [[task]] = await conn.query(
    `SELECT t.task_name, t.unique_code AS task_code, t.priority, t.due_date, t.status, 
            p.name AS project_name, p.unique_code AS project_code, p.owner_id, p.id AS project_id
     FROM tasks t 
     JOIN projects p ON p.id = t.project_id 
     WHERE t.id = ?`,
    [taskId]
  );
  return task;
}

// Helper to get task assignees
async function getTaskAssignees(taskId, conn) {
  const [rows] = await conn.query(
    `SELECT e.first_name, e.last_name, e.email, e.unique_code 
     FROM task_assignees ta 
     JOIN employees e ON e.id = ta.employee_id 
     WHERE ta.task_id = ?`,
    [taskId]
  );
  return rows;
}

// Helper to get PM of project
async function getProjectPM(projectId, conn) {
  const [[pm]] = await conn.query(
    `SELECT e.first_name, e.last_name, e.email, e.unique_code 
     FROM projects p 
     JOIN employees e ON e.id = p.owner_id 
     WHERE p.id = ?`,
    [projectId]
  );
  return pm;
}

// Helper to get project clients
async function getProjectClients(projectId, conn) {
  const [rows] = await conn.query(
    `SELECT c.first_name, c.last_name, u.email 
     FROM project_clients pc 
     JOIN clients c ON c.id = pc.client_id 
     JOIN user u ON u.user_code = c.unique_code 
     WHERE pc.project_id = ?
     UNION
     SELECT c.first_name, c.last_name, u.email
     FROM projects p
     JOIN clients c ON c.id = p.client_id
     JOIN user u ON u.user_code = c.unique_code
     WHERE p.id = ?`,
    [projectId, projectId]
  );
  return rows;
}

// 2. Task Assigned Notification
// This function notifies assignees when a task is created or updated
export async function notifyTaskAssigned(taskId, newlyAssignedCodes = null, conn = pool) {
  try {
    const task = await getTaskDetails(taskId, conn);
    if (!task) return;

    let assignees = await getTaskAssignees(taskId, conn);
    if (newlyAssignedCodes) {
      assignees = assignees.filter(a => newlyAssignedCodes.includes(a.unique_code));
    }

    for (const emp of assignees) {
      const empName = `${emp.first_name} ${emp.last_name || ''}`.trim();
      const subject = `New Task: ${task.project_name} - ${task.task_name}`;
      const viewLink = `${FRONTEND_URL}/tasks/view/${task.task_code}`;

      const html = `
        <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
          <p>Hi ${empName},</p>
          <p>A new task has been assigned to you.</p>
          <p>Task: <strong>${task.task_name}</strong></p>
          <p>Project: <strong>${task.project_name}</strong></p>
          <p>Priority: <strong style="text-transform: capitalize;">${task.priority || 'None'}</strong></p>
          <p>Due Date: <strong>${formatDate(task.due_date)}</strong></p>
          <p>Please review the task and begin working on it.</p>
          <p style="margin-top: 24px; margin-bottom: 24px;">
            <a href="${viewLink}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Task</a>
          </p>
          <p>Thanks,<br/>Persone</p>
        </div>
      `;

      await sendEmail({ to: emp.email, subject, html });
    }
  } catch (err) {
    console.error('Failed to notify task assigned:', err);
  }
}

// Task Created - handles specific role dispatch logic
// if client added task: PM, admin, and emp have notifications (PM and Admin show client name; devs get general notification client added task)
// if admin/PM added task: assigned emp gets notification (already handled by notifyTaskAssigned)
// if PM added task: admin and employee get notification
export async function notifyTaskCreated(taskId, triggerUser, conn = pool) {
  try {
    const task = await getTaskDetails(taskId, conn);
    if (!task) return;

    const pm = await getProjectPM(task.project_id, conn);
    const admins = await getAdmins(conn);
    const assignees = await getTaskAssignees(taskId, conn);

    const isClient = triggerUser?.role === 'client';
    const isPm = triggerUser?.role === 'pm' || triggerUser?.role === 'project_manager';

    if (isClient) {
      const clientName = triggerUser?.first_name 
        ? `${triggerUser.first_name} ${triggerUser.last_name || ''}`.trim()
        : triggerUser?.user_name || 'Client';

      // 1. Notify PM (shows client name)
      if (pm) {
        const pmName = `${pm.first_name} ${pm.last_name || ''}`.trim();
        await sendEmail({
          to: pm.email,
          subject: `New Client Task: ${task.project_name} - ${task.task_name}`,
          html: `
            <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
              <p>Hi ${pmName},</p>
              <p>Client <strong>${clientName}</strong> has added a new task under project <strong>${task.project_name}</strong>.</p>
              <p>Task: <strong>${task.task_name}</strong></p>
              <p style="margin-top: 24px; margin-bottom: 24px;">
                <a href="${FRONTEND_URL}/tasks/view/${task.task_code}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Task</a>
              </p>
              <p>Thanks,<br/>Persone</p>
            </div>
          `
        });
      }

      // 2. Notify Admins (shows client name)
      for (const admin of admins) {
        const adminName = admin.first_name ? `${admin.first_name} ${admin.last_name || ''}`.trim() : admin.user_name;
        await sendEmail({
          to: admin.email,
          subject: `New Client Task: ${task.project_name} - ${task.task_name}`,
          html: `
            <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
              <p>Hi ${adminName},</p>
              <p>Client <strong>${clientName}</strong> has added a new task under project <strong>${task.project_name}</strong>.</p>
              <p>Task: <strong>${task.task_name}</strong></p>
              <p style="margin-top: 24px; margin-bottom: 24px;">
                <a href="${FRONTEND_URL}/tasks/view/${task.task_code}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Task</a>
              </p>
              <p>Thanks,<br/>Persone</p>
            </div>
          `
        });
      }

      // 3. Notify Employees/Devs (receives the standard task assigned email notification)
      await notifyTaskAssigned(taskId, null, conn);
    } else {
      // Admin/PM created task.
      // Notify assigned employees
      await notifyTaskAssigned(taskId, null, conn);

      // If PM created it, notify Admins as well
      if (isPm) {
        const triggerName = triggerUser?.first_name 
          ? `${triggerUser.first_name} ${triggerUser.last_name || ''}`.trim()
          : triggerUser?.user_name || 'Project Manager';

        for (const admin of admins) {
          const adminName = admin.first_name ? `${admin.first_name} ${admin.last_name || ''}`.trim() : admin.user_name;
          await sendEmail({
            to: admin.email,
            subject: `PM Created Task: ${task.project_name} - ${task.task_name}`,
            html: `
              <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
                <p>Hi ${adminName},</p>
                <p>Project Manager <strong>${triggerName}</strong> has created task <strong>${task.task_name}</strong> under project <strong>${task.project_name}</strong>.</p>
                <p style="margin-top: 24px; margin-bottom: 24px;">
                  <a href="${FRONTEND_URL}/tasks/view/${task.task_code}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Task</a>
                </p>
                <p>Thanks,<br/>Persone</p>
              </div>
            `
          });
        }
      }
    }
  } catch (err) {
    console.error('Failed to notify task created:', err);
  }
}

// 3. Task Status Changed Notification
export async function notifyTaskStatusChanged(taskId, oldStatus, newStatus, triggerUser, conn = pool) {
  try {
    const task = await getTaskDetails(taskId, conn);
    if (!task) return;

    const assignees = await getTaskAssignees(taskId, conn);
    const pm = await getProjectPM(task.project_id, conn);
    const admins = await getAdmins(conn);
    const clients = await getProjectClients(task.project_id, conn);

    const isTriggerUserEmployee = triggerUser?.role === 'employee' || triggerUser?.user_type === 'user';

    // Collect all recipients and deduplicate by email
    const recipientsMap = new Map();

    for (const a of assignees) {
      if (triggerUser?.email && a.email === triggerUser.email) continue;
      recipientsMap.set(a.email.toLowerCase(), { email: a.email, name: `${a.first_name} ${a.last_name || ''}`.trim(), role: 'employee' });
    }
    if (pm && !(triggerUser?.email && pm.email === triggerUser.email)) {
      recipientsMap.set(pm.email.toLowerCase(), { email: pm.email, name: `${pm.first_name} ${pm.last_name || ''}`.trim(), role: 'pm' });
    }
    for (const admin of admins) {
      if (triggerUser?.email && admin.email === triggerUser.email) continue;
      recipientsMap.set(admin.email.toLowerCase(), { email: admin.email, name: admin.first_name ? `${admin.first_name} ${admin.last_name || ''}`.trim() : admin.user_name, role: 'admin' });
    }
    for (const c of clients) {
      if (triggerUser?.email && c.email === triggerUser.email) continue;
      recipientsMap.set(c.email.toLowerCase(), { email: c.email, name: `${c.first_name} ${c.last_name || ''}`.trim(), role: 'client' });
    }

    const recipients = Array.from(recipientsMap.values());

    const formatStatus = (s) => s ? s.replace('_', ' ').toUpperCase() : 'NONE';

    for (const recipient of recipients) {
      let triggerName = triggerUser?.first_name 
        ? `${triggerUser.first_name} ${triggerUser.last_name || ''}`.trim()
        : triggerUser?.user_name || 'System';

      if (isTriggerUserEmployee && recipient.role === 'client') {
        triggerName = 'Dev';
      }

      const subject = `Task Status Updated: ${task.task_name}`;
      const viewLink = `${FRONTEND_URL}/tasks/view/${task.task_code}`;

      const html = `
        <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
          <p>Hi ${recipient.name},</p>
          <p>The status of the following task has been updated.</p>
          <p>Task: <strong>${task.task_name}</strong></p>
          <p>Previous Status: <strong style="color: #64748b;">${formatStatus(oldStatus)}</strong></p>
          <p>Current Status: <strong style="color: #15b4ef;">${formatStatus(newStatus)}</strong></p>
          <p>Updated By: <strong>${triggerName}</strong></p>
          <p style="margin-top: 24px; margin-bottom: 24px;">
            <a href="${viewLink}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Task</a>
          </p>
          <p>Thanks,<br/>Persone</p>
        </div>
      `;

      await sendEmail({ to: recipient.email, subject, html });
    }
  } catch (err) {
    console.error('Failed to notify task status changed:', err);
  }
}

// 4. New Comment Added Notification
export async function notifyNewComment(taskId, commentText, triggerUser, conn = pool) {
  try {
    const task = await getTaskDetails(taskId, conn);
    if (!task) return;

    const assignees = await getTaskAssignees(taskId, conn);
    const pm = await getProjectPM(task.project_id, conn);
    const admins = await getAdmins(conn);
    const clients = await getProjectClients(task.project_id, conn);

    const isTriggerUserEmployee = triggerUser?.role === 'employee' || triggerUser?.user_type === 'user';

    // Collect all recipients and deduplicate by email
    const recipientsMap = new Map();

    for (const a of assignees) {
      if (triggerUser?.email && a.email === triggerUser.email) continue;
      recipientsMap.set(a.email.toLowerCase(), { email: a.email, name: `${a.first_name} ${a.last_name || ''}`.trim(), role: 'employee' });
    }
    if (pm && !(triggerUser?.email && pm.email === triggerUser.email)) {
      recipientsMap.set(pm.email.toLowerCase(), { email: pm.email, name: `${pm.first_name} ${pm.last_name || ''}`.trim(), role: 'pm' });
    }
    for (const admin of admins) {
      if (triggerUser?.email && admin.email === triggerUser.email) continue;
      recipientsMap.set(admin.email.toLowerCase(), { email: admin.email, name: admin.first_name ? `${admin.first_name} ${admin.last_name || ''}`.trim() : admin.user_name, role: 'admin' });
    }
    for (const c of clients) {
      if (triggerUser?.email && c.email === triggerUser.email) continue;
      recipientsMap.set(c.email.toLowerCase(), { email: c.email, name: `${c.first_name} ${c.last_name || ''}`.trim(), role: 'client' });
    }

    const recipients = Array.from(recipientsMap.values());

    for (const recipient of recipients) {
      let triggerName = triggerUser?.first_name 
        ? `${triggerUser.first_name} ${triggerUser.last_name || ''}`.trim()
        : triggerUser?.user_name || 'System';

      if (isTriggerUserEmployee && recipient.role === 'client') {
        triggerName = 'Dev';
      }

      const subject = `New Comment Added: ${task.task_name}`;
      const viewLink = `${FRONTEND_URL}/tasks/view/${task.task_code}`;

      const html = `
        <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
          <p>Hi ${recipient.name},</p>
          <p>A new comment has been added to one of your tasks.</p>
          <p>Task: <strong>${task.task_name}</strong></p>
          <p>Commented By: <strong>${triggerName}</strong></p>
          <div style="padding: 12px; background: #f8fafc; border-left: 4px solid #15b4ef; border-radius: 4px; margin: 16px 0; font-style: italic;">
            "${commentText}"
          </div>
          <p style="margin-top: 24px; margin-bottom: 24px;">
            <a href="${viewLink}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Task</a>
          </p>
          <p>Thanks,<br/>Persone</p>
        </div>
      `;

      await sendEmail({ to: recipient.email, subject, html });
    }
  } catch (err) {
    console.error('Failed to notify new comment:', err);
  }
}

// 5. Priority Changed Notification
export async function notifyTaskPriorityChanged(taskId, oldPriority, newPriority, triggerUser, conn = pool) {
  try {
    const task = await getTaskDetails(taskId, conn);
    if (!task) return;

    const assignees = await getTaskAssignees(taskId, conn);
    const triggerName = triggerUser?.first_name 
      ? `${triggerUser.first_name} ${triggerUser.last_name || ''}`.trim()
      : triggerUser?.user_name || 'System';

    for (const emp of assignees) {
      if (emp.email === triggerUser?.email) continue;
      const empName = `${emp.first_name} ${emp.last_name || ''}`.trim();
      const subject = `Task Priority Updated: ${task.task_name}`;
      const viewLink = `${FRONTEND_URL}/tasks/view/${task.task_code}`;

      const html = `
        <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
          <p>Hi ${empName},</p>
          <p>The priority of your task has been updated.</p>
          <p>Task: <strong>${task.task_name}</strong></p>
          <p>Previous Priority: <strong style="text-transform: capitalize; color: #64748b;">${oldPriority || 'None'}</strong></p>
          <p>New Priority: <strong style="text-transform: capitalize; color: #ef4444;">${newPriority || 'None'}</strong></p>
          <p>Updated By: <strong>${triggerName}</strong></p>
          <p style="margin-top: 24px; margin-bottom: 24px;">
            <a href="${viewLink}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Task</a>
          </p>
          <p>Thanks,<br/>Persone</p>
        </div>
      `;

      await sendEmail({ to: emp.email, subject, html });
    }
  } catch (err) {
    console.error('Failed to notify priority changed:', err);
  }
}

// 6. Due Date Changed Notification
export async function notifyTaskDueDateChanged(taskId, oldDueDate, newDueDate, triggerUser, conn = pool) {
  try {
    const task = await getTaskDetails(taskId, conn);
    if (!task) return;

    const assignees = await getTaskAssignees(taskId, conn);
    const triggerName = triggerUser?.first_name 
      ? `${triggerUser.first_name} ${triggerUser.last_name || ''}`.trim()
      : triggerUser?.user_name || 'System';

    for (const emp of assignees) {
      if (emp.email === triggerUser?.email) continue;
      const empName = `${emp.first_name} ${emp.last_name || ''}`.trim();
      const subject = `Due Date Updated: ${task.task_name}`;
      const viewLink = `${FRONTEND_URL}/tasks/view/${task.task_code}`;

      const html = `
        <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
          <p>Hi ${empName},</p>
          <p>The due date for your task has been updated.</p>
          <p>Task: <strong>${task.task_name}</strong></p>
          <p>Previous Due Date: <strong>${formatDate(oldDueDate)}</strong></p>
          <p>New Due Date: <strong>${formatDate(newDueDate)}</strong></p>
          <p>Updated By: <strong>${triggerName}</strong></p>
          <p style="margin-top: 24px; margin-bottom: 24px;">
            <a href="${viewLink}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Task</a>
          </p>
          <p>Thanks,<br/>Persone</p>
        </div>
      `;

      await sendEmail({ to: emp.email, subject, html });
    }
  } catch (err) {
    console.error('Failed to notify due date changed:', err);
  }
}

// 7. Daily Reminder Cron Job
export async function sendDailyReminders(conn = pool) {
  try {
    console.log('⏳ Running Daily Task Reminders...');
    const todayStr = new Date().toISOString().split('T')[0];

    // Fetch all active employees
    const [employees] = await conn.query(
      `SELECT e.id, e.first_name, e.last_name, e.email 
       FROM employees e 
       JOIN user u ON u.user_code = e.unique_code 
       WHERE e.emp_status = 'on' AND u.status = 'on'`
    );

    for (const emp of employees) {
      const empName = `${emp.first_name} ${emp.last_name || ''}`.trim();

      // Fetch all assigned, unclosed tasks for this employee
      const [tasks] = await conn.query(
        `SELECT t.task_name, t.due_date, t.priority, p.name AS project_name 
         FROM tasks t 
         JOIN task_assignees ta ON ta.task_id = t.id 
         JOIN projects p ON p.id = t.project_id
         WHERE ta.employee_id = ? AND t.status != 'closed'`,
        [emp.id]
      );

      if (tasks.length === 0) continue;

      // Filter overdue vs due today
      const overdue = tasks.filter(t => {
        if (!t.due_date) return false;
        const dueStr = new Date(t.due_date).toISOString().split('T')[0];
        return dueStr < todayStr;
      });

      const dueToday = tasks.filter(t => {
        if (!t.due_date) return false;
        const dueStr = new Date(t.due_date).toISOString().split('T')[0];
        return dueStr === todayStr;
      });

      // Template Selection Logic:
      // 1. If there are overdue tasks: Send "Reminder: You have overdue tasks"
      if (overdue.length > 0) {
        const subject = 'Reminder: You have overdue tasks';
        let tableRowsHtml = '';

        for (const t of overdue) {
          tableRowsHtml += `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${t.task_name}</td>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #ef4444; font-weight: bold;">${formatDate(t.due_date)}</td>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-transform: capitalize;">${t.priority || 'None'}</td>
            </tr>
          `;
        }

        const html = `
          <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
            <p>Hi ${empName},</p>
            <p>You have <strong>${overdue.length} overdue task(s)</strong> that require your attention.</p>
            <table style="width: 100%; border-collapse: collapse; text-align: left; margin: 20px 0;">
              <thead>
                <tr style="background: #f8fafc;">
                  <th style="padding: 10px; border-bottom: 2px solid #cbd5e1;">Task</th>
                  <th style="padding: 10px; border-bottom: 2px solid #cbd5e1;">Due Date</th>
                  <th style="padding: 10px; border-bottom: 2px solid #cbd5e1;">Priority</th>
                </tr>
              </thead>
              <tbody>
                ${tableRowsHtml}
              </tbody>
            </table>
            <p>Please review and update these tasks as soon as possible.</p>
            <p style="margin-top: 24px; margin-bottom: 24px;">
              <a href="${FRONTEND_URL}/tasks" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View My Tasks</a>
            </p>
            <p>Thanks,<br/>Team Persone</p>
          </div>
        `;

        await sendEmail({ to: emp.email, subject, html });
      }
      // 2. If no overdue tasks, but tasks due today: Send "Reminder: Tasks due today"
      else if (dueToday.length > 0) {
        const subject = 'Reminder: Tasks due today';
        const html = `
          <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
            <p>Hi ${empName},</p>
            <p>You have <strong>${dueToday.length} task(s)</strong> due today.</p>
            <p>Please review and complete them before the end of the day.</p>
            <p style="margin-top: 24px; margin-bottom: 24px;">
              <a href="${FRONTEND_URL}/tasks" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View My Tasks</a>
            </p>
            <p>Thanks,<br/>Persone</p>
          </div>
        `;

        await sendEmail({ to: emp.email, subject, html });
      }
    }
    console.log('✔ Daily task reminders complete!');
  } catch (err) {
    console.error('Failed to run daily reminders cron:', err);
  }
}

// 8. New Document Uploaded Notification
export async function notifyNewDocument(taskId, fileName, triggerUser, conn = pool) {
  try {
    const task = await getTaskDetails(taskId, conn);
    if (!task) return;

    const assignees = await getTaskAssignees(taskId, conn);
    const pm = await getProjectPM(task.project_id, conn);
    const admins = await getAdmins(conn);
    const clients = await getProjectClients(task.project_id, conn);

    const isTriggerUserEmployee = triggerUser?.role === 'employee' || triggerUser?.user_type === 'user';

    // Collect all recipients and deduplicate by email
    const recipientsMap = new Map();

    for (const a of assignees) {
      if (triggerUser?.email && a.email === triggerUser.email) continue;
      recipientsMap.set(a.email.toLowerCase(), { email: a.email, name: `${a.first_name} ${a.last_name || ''}`.trim(), role: 'employee' });
    }
    if (pm && !(triggerUser?.email && pm.email === triggerUser.email)) {
      recipientsMap.set(pm.email.toLowerCase(), { email: pm.email, name: `${pm.first_name} ${pm.last_name || ''}`.trim(), role: 'pm' });
    }
    for (const admin of admins) {
      if (triggerUser?.email && admin.email === triggerUser.email) continue;
      recipientsMap.set(admin.email.toLowerCase(), { email: admin.email, name: admin.first_name ? `${admin.first_name} ${admin.last_name || ''}`.trim() : admin.user_name, role: 'admin' });
    }
    for (const c of clients) {
      if (triggerUser?.email && c.email === triggerUser.email) continue;
      recipientsMap.set(c.email.toLowerCase(), { email: c.email, name: `${c.first_name} ${c.last_name || ''}`.trim(), role: 'client' });
    }

    const recipients = Array.from(recipientsMap.values());

    for (const recipient of recipients) {
      let triggerName = triggerUser?.first_name 
        ? `${triggerUser.first_name} ${triggerUser.last_name || ''}`.trim()
        : triggerUser?.user_name || 'System';

      if (isTriggerUserEmployee && recipient.role === 'client') {
        triggerName = 'Dev';
      }

      const subject = `New Document Uploaded: ${task.task_name}`;
      const viewLink = `${FRONTEND_URL}/tasks/view/${task.task_code}`;

      const html = `
        <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px;">
          <p>Hi ${recipient.name},</p>
          <p>A new document has been uploaded to the task.</p>
          <p>Task: <strong>${task.task_name}</strong></p>
          <p>File Name: <strong>${fileName}</strong></p>
          <p>Uploaded By: <strong>${triggerName}</strong></p>
          <p style="margin-top: 24px; margin-bottom: 24px;">
            <a href="${viewLink}" style="display: inline-block; padding: 12px 24px; background: #15b4ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">View Task</a>
          </p>
          <p>Thanks,<br/>Persone</p>
        </div>
      `;

      await sendEmail({ to: recipient.email, subject, html });
    }
  } catch (err) {
    console.error('Failed to notify new document:', err);
  }
}
