// routes/clients.js
import { Router } from 'express';
import bcrypt from 'bcrypt';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

// POST /api/clients — admin only, creates client + their login together
// body: { first_name, last_name, company_name, email, username, password }
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { first_name, last_name, company_name, email, username, password } = req.body;

  if (!first_name || !email || !username || !password) {
    return res.status(400).json({ error: 'First name, email, username, and password are required' });
  }

  try {
    const [clientResult] = await pool.query(
      'INSERT INTO clients (first_name, last_name, company_name) VALUES (?, ?, ?)',
      [first_name, last_name || null, company_name || null]
    );
    const clientId = clientResult.insertId;

    const hashedPassword = await bcrypt.hash(password, 10);

    // NOTE: role is 'client', employee_id stays NULL, client_id links to the clients row.
    // There is intentionally no "change password" route for clients — only admin can
    // (re)create their login, matching the requirement discussed.
    await pool.query(
      'INSERT INTO users (email, username, password, role, employee_id, client_id) VALUES (?, ?, ?, ?, ?, ?)',
      [email, username, hashedPassword, 'client', null, clientId]
    );

    res.status(201).json({
      message: 'Client created successfully',
      client: { id: clientId, first_name, last_name, company_name, email, username },
    });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email or username already exists' });
    }
    res.status(500).json({ error: 'Failed to create client' });
  }
});

// GET /api/clients — admin only, list all clients
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.first_name, c.last_name, c.company_name, u.email, u.username
       FROM clients c
       LEFT JOIN users u ON u.client_id = c.id
       ORDER BY c.id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

// GET /api/clients/me — logged-in client's own profile
router.get('/me', verifyToken, async (req, res) => {
  const { client_id, role } = req.user;

  if (role !== 'client') {
    return res.status(400).json({ error: 'This account is not a client account' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.first_name, c.last_name, c.company_name, u.email, u.username
       FROM clients c LEFT JOIN users u ON u.client_id = c.id
       WHERE c.id = ?`,
      [client_id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Client record not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch your profile' });
  }
});

// PUT /api/clients/:id — admin only, update client details (name/company only, not password)
router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, company_name } = req.body;

  if (!first_name) {
    return res.status(400).json({ error: 'First name is required' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE clients SET first_name = ?, last_name = ?, company_name = ? WHERE id = ?',
      [first_name, last_name || null, company_name || null, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Client not found' });
    res.json({ message: 'Client updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update client' });
  }
});

// DELETE /api/clients/:id — admin only
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM users WHERE client_id = ?', [id]);
    const [result] = await pool.query('DELETE FROM clients WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Client not found' });
    res.json({ message: 'Client deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete client' });
  }
});

export default router;
