import { Router } from 'express';
import pool from '../../db.js';
import { verifyToken, requireRole } from '../../middleware/auth.js';

const router = Router({ mergeParams: true });

// GET /api/projects/:projectCode/clients — List clients assigned to this project
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.unique_code AS client_code,
              CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, '')) AS client_name,
              c.first_name, c.last_name, c.status,
              u.email, u.user_name AS username
       FROM project_clients pc
       JOIN clients c ON c.id = pc.client_id
       LEFT JOIN user u ON u.user_code = c.unique_code
       WHERE pc.project_id = ?
       ORDER BY c.first_name ASC`,
      [req.projectId]
    );

    // Also include client from projects.client_id if not in project_clients
    const [projRows] = await pool.query('SELECT client_id FROM projects WHERE id = ?', [req.projectId]);
    if (projRows.length > 0 && projRows[0].client_id) {
      const pClientId = projRows[0].client_id;
      const alreadyIncluded = rows.some(r => r.id === pClientId);
      if (!alreadyIncluded) {
        const [directClient] = await pool.query(
          `SELECT c.id, c.unique_code AS client_code,
                  CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, '')) AS client_name,
                  c.first_name, c.last_name, c.status,
                  u.email, u.user_name AS username
           FROM clients c
           LEFT JOIN user u ON u.user_code = c.unique_code
           WHERE c.id = ?`,
          [pClientId]
        );
        if (directClient.length > 0) {
          rows.push(directClient[0]);
        }
      }
    }

    res.json(rows.map(r => ({
      ...r,
      client_name: r.client_name ? r.client_name.trim() : r.username || 'Client',
      status: r.status === 'off' ? 'inactive' : 'active'
    })));
  } catch (err) {
    console.error('Failed to fetch project clients:', err);
    res.status(500).json({ error: 'Failed to fetch project clients' });
  }
});

// POST /api/projects/:projectCode/clients — Assign client(s) to project (admin only)
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { client_codes, client_code } = req.body;
  const codesToAssign = Array.isArray(client_codes) ? client_codes : client_code ? [client_code] : [];

  if (!codesToAssign.length) {
    return res.status(400).json({ error: 'client_codes (array) or client_code (string) is required' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    for (const code of codesToAssign) {
      const [cRows] = await conn.query('SELECT id FROM clients WHERE unique_code = ? LIMIT 1', [code]);
      if (cRows.length > 0) {
        const clientId = cRows[0].id;
        await conn.query('INSERT IGNORE INTO project_clients (project_id, client_id) VALUES (?, ?)', [req.projectId, clientId]);
        // Also update projects.client_id if not set
        await conn.query('UPDATE projects SET client_id = ? WHERE id = ? AND (client_id IS NULL OR client_id = 0)', [clientId, req.projectId]);
      }
    }

    await conn.commit();
    // Send email notification
    try {
      const { notifyProjectClientAdded } = await import('../../helpers/emailNotifications.js');
      notifyProjectClientAdded(req.params.projectCode, codesToAssign);
    } catch (e) {
      console.error('Email notification failed:', e);
    }
    res.status(201).json({ message: 'Client(s) assigned to project successfully' });
  } catch (err) {
    await conn.rollback();
    console.error('Failed to assign client to project:', err);
    res.status(500).json({ error: 'Failed to assign client to project' });
  } finally {
    conn.release();
  }
});

// DELETE /api/projects/:projectCode/clients/:clientCode — Unassign client from project (admin only)
router.delete('/:clientCode', verifyToken, requireRole('admin'), async (req, res) => {
  const { clientCode } = req.params;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [cRows] = await conn.query('SELECT id FROM clients WHERE unique_code = ? LIMIT 1', [clientCode]);
    if (cRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Client not found' });
    }
    const clientId = cRows[0].id;

    await conn.query('DELETE FROM project_clients WHERE project_id = ? AND client_id = ?', [req.projectId, clientId]);
    await conn.query('UPDATE projects SET client_id = NULL WHERE id = ? AND client_id = ?', [req.projectId, clientId]);

    await conn.commit();
    res.json({ message: 'Client unassigned from project successfully' });
  } catch (err) {
    await conn.rollback();
    console.error('Failed to unassign client:', err);
    res.status(500).json({ error: 'Failed to unassign client' });
  } finally {
    conn.release();
  }
});

export default router;
