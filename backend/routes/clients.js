// routes/clients.js
import { Router } from 'express';
import bcrypt from 'bcrypt';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { makeUniqueCode } from './tasks/projectHelpers.js';

const router = Router();

// POST /api/clients — admin only, creates client + their login together
// body: { first_name, last_name, company_name, email, phone, address, username, password, status, assigned_projects }
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const {
    first_name,
    last_name,
    company_name,
    email,
    phone,
    address,
    username,
    password,
    status = 'active',
    assigned_projects = []
  } = req.body;

  if (!first_name || !email || !username || !password) {
    return res.status(400).json({ error: 'First name, email, username, and password are required' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const clientUniqueCode = makeUniqueCode();
    const dbStatus = status === 'inactive' ? 'off' : 'on';

    const [clientResult] = await conn.query(
      'INSERT INTO clients (unique_code, first_name, last_name, company_name, phone, address, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [clientUniqueCode, first_name, last_name || null, company_name || null, phone || null, address || null, dbStatus]
    );
    const clientId = clientResult.insertId;

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create login record in user table linked via user_code = clients.unique_code
    await conn.query(
      'INSERT INTO user (user_code, user_name, email, password, first_name, last_name, role, status, user_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [clientUniqueCode, username, email, hashedPassword, first_name, last_name || '', 'client', dbStatus, 'client']
    );

    // Assign projects if provided
    if (assigned_projects && Array.isArray(assigned_projects) && assigned_projects.length > 0) {
      // Fetch internal project IDs from unique codes
      const [projRows] = await conn.query(
        `SELECT id FROM projects WHERE unique_code IN (${assigned_projects.map(() => '?').join(',')})`,
        assigned_projects
      );
      const projectIds = projRows.map(r => r.id);
      if (projectIds.length > 0) {
        await conn.query(
          `UPDATE projects SET client_id = ? WHERE id IN (${projectIds.map(() => '?').join(',')})`,
          [clientId, ...projectIds]
        );
      }
    }

    await conn.commit();

    res.status(201).json({
      message: 'Client created successfully',
      client: {
        id: clientId,
        unique_code: clientUniqueCode,
        first_name,
        last_name,
        company_name,
        email,
        phone,
        address,
        username,
        status: dbStatus === 'off' ? 'inactive' : 'active'
      },
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email or username already exists' });
    }
    res.status(500).json({ error: 'Failed to create client' });
  } finally {
    conn.release();
  }
});

// GET /api/clients — admin only, list all clients
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.unique_code, c.first_name, c.last_name, c.company_name, c.phone, c.address, c.status,
              u.email, u.user_name AS username
       FROM clients c
       LEFT JOIN user u ON u.user_code = c.unique_code
       ORDER BY c.id DESC`
    );

    // Retrieve assigned projects for each client
    for (const client of rows) {
      client.status = client.status === 'off' ? 'inactive' : 'active';
      const [projects] = await pool.query(
        'SELECT unique_code, name, project_code FROM projects WHERE client_id = ?',
        [client.id]
      );
      client.assigned_projects = projects;
    }

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

// GET /api/clients/me — logged-in client's own profile
router.get('/me', verifyToken, async (req, res) => {
  const { role, user_code } = req.user;

  if (role !== 'client') {
    return res.status(400).json({ error: 'This account is not a client account' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.unique_code, c.first_name, c.last_name, c.company_name, c.phone, c.address, c.status,
              u.email, u.user_name AS username
       FROM clients c
       LEFT JOIN user u ON u.user_code = c.unique_code
       WHERE c.unique_code = ?`,
      [user_code]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Client record not found' });
    
    const client = rows[0];
    client.status = client.status === 'off' ? 'inactive' : 'active';

    res.json(client);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch your profile' });
  }
});

// GET /api/clients/:id — admin only, get single client details
router.get('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.unique_code, c.first_name, c.last_name, c.company_name, c.phone, c.address, c.status,
              u.email, u.user_name AS username
       FROM clients c
       LEFT JOIN user u ON u.user_code = c.unique_code
       WHERE c.id = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Client not found' });

    const client = rows[0];
    client.status = client.status === 'off' ? 'inactive' : 'active';

    const [projects] = await pool.query(
      'SELECT unique_code, name, project_code FROM projects WHERE client_id = ?',
      [client.id]
    );
    client.assigned_projects = projects;

    res.json(client);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch client' });
  }
});

// PUT /api/clients/:id — admin only, update client details
router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const {
    first_name,
    last_name,
    company_name,
    phone,
    address,
    status,
    email,
    username,
    assigned_projects
  } = req.body;

  if (!first_name) {
    return res.status(400).json({ error: 'First name is required' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [clientRows] = await conn.query('SELECT unique_code FROM clients WHERE id = ?', [id]);
    if (clientRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Client not found' });
    }
    const clientUniqueCode = clientRows[0].unique_code;
    const dbStatus = status === 'inactive' ? 'off' : 'on';

    // 1. Update clients table
    await conn.query(
      'UPDATE clients SET first_name = ?, last_name = ?, company_name = ?, phone = ?, address = ?, status = ? WHERE id = ?',
      [first_name, last_name || null, company_name || null, phone || null, address || null, dbStatus, id]
    );

    // 2. Update user table
    await conn.query(
      'UPDATE user SET first_name = ?, last_name = ?, email = ?, user_name = ?, status = ? WHERE user_code = ?',
      [first_name, last_name || '', email || '', username || '', dbStatus, clientUniqueCode]
    );

    // 3. Update project assignments
    if (assigned_projects && Array.isArray(assigned_projects)) {
      // Clear current assignments
      await conn.query('UPDATE projects SET client_id = NULL WHERE client_id = ?', [id]);

      // Apply new assignments
      if (assigned_projects.length > 0) {
        const [projRows] = await conn.query(
          `SELECT id FROM projects WHERE unique_code IN (${assigned_projects.map(() => '?').join(',')})`,
          assigned_projects
        );
        const projectIds = projRows.map(r => r.id);
        if (projectIds.length > 0) {
          await conn.query(
            `UPDATE projects SET client_id = ? WHERE id IN (${projectIds.map(() => '?').join(',')})`,
            [id, ...projectIds]
          );
        }
      }
    }

    await conn.commit();
    res.json({ message: 'Client updated successfully' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email or username already exists' });
    }
    res.status(500).json({ error: 'Failed to update client' });
  } finally {
    conn.release();
  }
});

// POST /api/clients/:id/reset-password — admin only, reset client password
router.post('/:id/reset-password', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  try {
    const [clientRows] = await pool.query('SELECT unique_code FROM clients WHERE id = ?', [id]);
    if (clientRows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    const clientUniqueCode = clientRows[0].unique_code;

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query('UPDATE user SET password = ? WHERE user_code = ?', [hashedPassword, clientUniqueCode]);

    res.json({ message: 'Client password reset successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to reset client password' });
  }
});

// DELETE /api/clients/:id — admin only
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [clientRows] = await conn.query('SELECT unique_code FROM clients WHERE id = ?', [id]);
    if (clientRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Client not found' });
    }
    const clientUniqueCode = clientRows[0].unique_code;

    // 1. Delete user login row
    await conn.query('DELETE FROM user WHERE user_code = ?', [clientUniqueCode]);

    // 2. Set projects client_id = NULL (though ON DELETE SET NULL constraint also does this)
    await conn.query('UPDATE projects SET client_id = NULL WHERE client_id = ?', [id]);

    // 3. Delete clients row
    await conn.query('DELETE FROM clients WHERE id = ?', [id]);

    await conn.commit();
    res.json({ message: 'Client deleted successfully' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to delete client' });
  } finally {
    conn.release();
  }
});

export default router;
