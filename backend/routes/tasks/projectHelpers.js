import pool from '../../db.js';
import { randomBytes } from 'crypto';

const codeTables = new Set(['projects', 'task_lists', 'tasks', 'project_documents', 'task_files']);

// Public identifiers follow the same opaque, random format as employees.unique_code.
// Database numeric IDs and business codes (project_code, task_code) are never exposed.
export function makeUniqueCode() {
  return randomBytes(12).toString('base64url');
}

export async function findIdByCode(table, uniqueCode, connection = pool) {
  if (!codeTables.has(table) || !uniqueCode) return null;
  const [rows] = await connection.query(
    `SELECT id FROM ${table} WHERE unique_code = ? LIMIT 1`,
    [uniqueCode]
  );
  return rows[0]?.id ?? null;
}

export async function findEmployeeId(uniqueCode, connection = pool) {
  if (!uniqueCode) return null;
  const [rows] = await connection.query(
    'SELECT id FROM employees WHERE unique_code = ? LIMIT 1',
    [uniqueCode]
  );
  return rows[0]?.id ?? null;
}

export async function resolveProjectId(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, client_id FROM projects WHERE unique_code = ? OR project_code = ? OR id = ? LIMIT 1',
      [req.params.projectCode, req.params.projectCode, req.params.projectCode]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Project not found' });

    const project = rows[0];

    // Auth check for client: prevent cross-client access
    if (req.user && req.user.role === 'client') {
      if (project.client_id !== req.user.client_id) {
        return res.status(403).json({ error: 'Forbidden: You do not have access to this project' });
      }
    }

    req.projectId = project.id;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to resolve project' });
  }
}

export const projectStatuses = new Set(['active', 'deactivated', 'completed']);
