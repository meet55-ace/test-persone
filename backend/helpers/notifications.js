import pool from '../db.js';
import { randomBytes } from 'crypto';

function makeUniqueCode() {
  return randomBytes(12).toString('base64url');
}

/**
 * Creates a single user notification in the database
 */
export async function createNotification(userId, title, message, conn = pool) {
  try {
    const uniqueCode = makeUniqueCode();
    await conn.query(
      'INSERT INTO notifications (unique_code, user_id, title, message) VALUES (?, ?, ?, ?)',
      [uniqueCode, userId, title, message]
    );
  } catch (err) {
    console.error('Failed to create notification:', err);
  }
}

/**
 * Dispatches a notification to all Admin user accounts
 */
export async function notifyAdmins(title, message, conn = pool) {
  try {
    const [admins] = await conn.query("SELECT id FROM user WHERE user_type = 'admin'");
    for (const admin of admins) {
      await createNotification(admin.id, title, message, conn);
    }
  } catch (err) {
    console.error('Failed to notify admins:', err);
  }
}

/**
 * Dispatches a notification to all employees assigned to a specific task
 */
export async function notifyTaskAssignees(taskId, title, message, excludeUserId = null, conn = pool) {
  try {
    const [assignees] = await conn.query(
      `SELECT u.id FROM task_assignees ta 
       JOIN employees e ON e.id = ta.employee_id 
       JOIN user u ON u.user_code = e.unique_code 
       WHERE ta.task_id = ?`,
      [taskId]
    );
    for (const assignee of assignees) {
      if (excludeUserId && assignee.id === excludeUserId) continue;
      await createNotification(assignee.id, title, message, conn);
    }
  } catch (err) {
    console.error('Failed to notify task assignees:', err);
  }
}

/**
 * Dispatches a notification to the client linked to the task's project
 */
export async function notifyTaskClient(taskId, title, message, conn = pool) {
  try {
    const [clients] = await conn.query(
      `SELECT u.id FROM tasks t 
       JOIN projects p ON p.id = t.project_id 
       JOIN clients c ON c.id = p.client_id 
       JOIN user u ON u.user_code = c.unique_code 
       WHERE t.id = ?`,
      [taskId]
    );
    if (clients.length > 0) {
      await createNotification(clients[0].id, title, message, conn);
    }
  } catch (err) {
    console.error('Failed to notify task client:', err);
  }
}
