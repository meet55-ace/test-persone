import pool from '../../db.js';

export function isNumericId(value) {
  return /^\d+$/.test(String(value));
}

export async function findProjectId(idOrCode) {
  if (isNumericId(idOrCode)) return Number(idOrCode);

  const [rows] = await pool.query(
    'SELECT id FROM projects WHERE project_code = ? LIMIT 1',
    [idOrCode]
  );
  return rows[0]?.id ?? null;
}

// DB stores "deactivated"; some clients send/expect "inactive"
export function normalizeStatusInput(status) {
  if (status === 'inactive') return 'deactivated';
  return status;
}

export function normalizeStatusOutput(status) {
  if (status === 'deactivated') return 'inactive';
  return status;
}

export async function resolveProjectId(req, res, next) {
  const { projectId } = req.params;

  if (isNumericId(projectId)) {
    return next();
  }

  try {
    const id = await findProjectId(projectId);
    if (!id) {
      return res.status(404).json({ error: 'Project not found' });
    }
    req.params.projectId = String(id);
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to resolve project' });
  }
}
