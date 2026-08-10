// routes/auth.js
import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import pool from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const EMAIL_FROM = process.env.EMAIL_FROM || `no-reply@${FRONTEND_URL.replace(/^https?:\/\//, '')}`;

function createTransporter() {
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

async function sendPasswordResetEmail(user, resetLink) {
  const transporter = createTransporter();

  const subject = 'Password reset request';
  const text = `Hello ${user.first_name || user.user_name},\n\n` +
    `We received a request to reset your password. Use the link below to choose a new password:\n\n` +
    `${resetLink}\n\n` +
    `If you did not request this, please ignore this email.\n\nThanks,\nThe Team`;
  const html = `<p>Hello ${user.first_name || user.user_name},</p>` +
    `<p>We received a request to reset your password. Click the button below to choose a new password.</p>` +
    `<p><a href="${resetLink}" style="display:inline-block;padding:12px 20px;background:#15b4ef;color:#fff;border-radius:8px;text-decoration:none;">Reset password</a></p>` +
    `<p>If you did not request this, please ignore this email.</p>` +
    `<p>Thanks,<br/>The Team</p>`;

  if (!transporter) {
    console.warn('SMTP is not configured. Password reset link:', resetLink);
    return { resetLink, sent: false };
  }

  await transporter.sendMail({
    from: EMAIL_FROM,
    to: user.email,
    subject,
    text,
    html,
  });

  return { resetLink, sent: true };
}

// POST /api/auth/login
// Matches against the legacy `user` table (email OR user_name), same as
// the old system. Uses employee_id.js's employees.unique_code = user.user_code
// as the link between the two tables.
router.post('/login', async (req, res) => {
  const { identifier, email, username, password } = req.body;
  const loginValue = identifier || email || username;

  if (!loginValue || !password) {
    return res.status(400).json({ error: 'Email/username and password are required' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM user WHERE (email = ? OR user_name = ?) LIMIT 1',
      [loginValue, loginValue]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email/username or password' });
    }

    const user = rows[0];

    

    // Legacy rows can have an empty password (e.g. users imported without a
    // login yet) — bcrypt.compare throws on an empty hash, so guard first.
    if (!user.password) {
      return res.status(401).json({ error: 'Invalid email/username or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email/username or password' });
    }

    if (user.status !== 'on') {
      return res.status(403).json({ error: 'This account has been Inactive' });
    }

    let employee_id = null;
    let client_id = null;
    if (user.role === 'client' && user.user_code) {
      const [clientRows] = await pool.query(
        'SELECT id FROM clients WHERE unique_code = ? LIMIT 1',
        [user.user_code]
      );
      if (clientRows.length > 0) {
        client_id = clientRows[0].id;
      }
    } else if (user.user_code) {
      const [empRows] = await pool.query(
        'SELECT id FROM employees WHERE unique_code = ? LIMIT 1',
        [user.user_code]
      );
      if (empRows.length > 0) {
        employee_id = empRows[0].id;
      }
    }

    const token = jwt.sign(
      {
        id: user.id,
        user_code: user.user_code,
        user_name: user.user_name,
        email: user.email,
        role: user.role,
        user_type: user.user_type,
        employee_id,
        client_id,
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        user_code: user.user_code,
        user_name: user.user_name,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        user_type: user.user_type,
        employee_id,
        client_id,
        photo: user.photo,
      },
    });
  } catch (err) {
    console.error('LOGIN ERROR:', err.message);
    console.error(err.stack);
    res.status(500).json({ error: 'Login failed', debug: err.message });
  }
});

// --------------------------------------------------------------
// POST /api/auth/change-password
// Body:
// {
//   "currentPassword": "oldpassword",
//   "newPassword": "newpassword"
// }
// --------------------------------------------------------------


router.post('/change-password', verifyToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userRole = String(req.user?.user_type || req.user?.role || '').toLowerCase();
  const isAdmin = userRole.includes('admin');

  console.log('CHANGE PASSWORD API HIT', {
    userId: req.user?.id,
    userCode: req.user?.user_code,
    isAdmin,
    hasCurrentPassword: !!currentPassword,
    newPasswordLength: newPassword ? newPassword.length : 0,
  });

  if (!newPassword) {
    return res.status(400).json({ error: 'New password is required' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters' });
  }

  try {
    let userId = req.user?.id;

    // If id missing in token, try to resolve via user_code
    if (!userId && req.user?.user_code) {
      const [urows] = await pool.query('SELECT id FROM user WHERE user_code = ? LIMIT 1', [req.user.user_code]);
      if (urows.length > 0) userId = urows[0].id;
    }

    if (!userId) {
      return res.status(400).json({ error: 'Unable to resolve user' });
    }

    // Only verify currentPassword if it was explicitly provided and user is not admin
    if (currentPassword && !isAdmin) {
      const [rows] = await pool.query('SELECT password FROM user WHERE id = ? LIMIT 1', [userId]);
      if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
      const user = rows[0];

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) return res.status(401).json({ error: 'Current password is incorrect' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE user SET password = ? WHERE id = ?', [hashedPassword, userId]);

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

async function updateProfileHandler(req, res) {
  console.log('ENTER updateProfileHandler', req.method, req.url);
  console.log('BODY:', req.body);
  console.log('USER:', req.user);
  const { first_name, last_name, email, user_name } = req.body;
  const { id, user_code, role, user_type } = req.user || {};

  // Defensive: if token payload doesn't include id (or it's stale), resolve
  // the current user's id from their user_code so duplicate checks use the
  // correct row. This avoids false "Email or username already in use" when
  // the token is missing the `id` field or contains a different id.
  let userId = id;
  if (!userId && user_code) {
    try {
      const [urows] = await pool.query('SELECT id FROM user WHERE user_code = ? LIMIT 1', [user_code]);
      if (urows.length > 0) userId = urows[0].id;
    } catch (e) {
      console.warn('Failed to resolve user id from user_code', e);
    }
  }

  if (!first_name && !last_name && !email && !user_name) {
    return res.status(400).json({ error: 'No fields provided for update' });
  }

  try {
    if (email || user_name) {
      const duplicateQuery = [];
      const duplicateValues = [];

      if (email) {
        duplicateQuery.push('email = ?');
        duplicateValues.push(email);
      }
      if (user_name) {
        duplicateQuery.push('user_name = ?');
        duplicateValues.push(user_name);
      }

      if (duplicateQuery.length > 0) {
        const [existing] = await pool.query(
          `SELECT id FROM user WHERE (${duplicateQuery.join(' OR ')}) AND id <> ? LIMIT 1`,
          [...duplicateValues, userId]
        );

        if (existing.length > 0) {
          return res.status(409).json({ error: 'Email or username already in use' });
        }
      }
    }

    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (email !== undefined) updateData.email = email;
    if (user_name !== undefined) updateData.user_name = user_name;

    const columns = Object.keys(updateData);
    const values = Object.values(updateData);

    if (columns.length > 0) {
      const setClause = columns.map((c) => `${c} = ?`).join(', ');
      await pool.query(`UPDATE user SET ${setClause} WHERE id = ?`, [...values, userId]);

      if (user_code && user_type !== 'admin') {
        const mirroredData = { ...updateData };
        const mirroredColumns = Object.keys(mirroredData);
        if (mirroredColumns.length > 0) {
          const mirrorClause = mirroredColumns.map((c) => `${c} = ?`).join(', ');
          const mirrorValues = Object.values(mirroredData);
          await pool.query(
            `UPDATE employees SET ${mirrorClause} WHERE unique_code = ?`,
            [...mirrorValues, user_code]
          );

          if (role === 'client') {
            await pool.query(
              `UPDATE clients SET first_name = ?, last_name = ?, email = ?, user_name = ? WHERE unique_code = ?`,
              [
                mirroredData.first_name || null,
                mirroredData.last_name || null,
                mirroredData.email || null,
                mirroredData.user_name || null,
                user_code,
              ]
            );
          }
        }
      }
    }

    const [rows] = await pool.query('SELECT * FROM user WHERE id = ? LIMIT 1', [userId]);
    const updatedUser = rows[0];

    res.json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email or username already in use' });
    }
    res.status(500).json({ error: 'Failed to update profile' });
  }
}

router.get('/profile', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM user WHERE id = ? LIMIT 1', [req.user.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const user = rows[0];

    let employee_id = null;
    let client_id = null;
    if (user.role === 'client' && user.user_code) {
      const [clientRows] = await pool.query(
        'SELECT id FROM clients WHERE unique_code = ? LIMIT 1',
        [user.user_code]
      );
      if (clientRows.length > 0) {
        client_id = clientRows[0].id;
      }
    } else if (user.user_code) {
      const [empRows] = await pool.query(
        'SELECT id FROM employees WHERE unique_code = ? LIMIT 1',
        [user.user_code]
      );
      if (empRows.length > 0) {
        employee_id = empRows[0].id;
      }
    }

    res.json({
      user: {
        id: user.id,
        user_code: user.user_code,
        user_name: user.user_name,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        user_type: user.user_type,
        employee_id,
        client_id,
        photo: user.photo,
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.put('/profile', verifyToken, updateProfileHandler);
router.post('/profile', verifyToken, updateProfileHandler);

router.post('/forgot-password', async (req, res) => {
  const { identifier, email, username } = req.body;
  const loginValue = identifier || email || username;

  if (!loginValue) {
    return res.status(400).json({ error: 'Email or username is required' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM user WHERE email = ? OR user_name = ? LIMIT 1',
      [loginValue, loginValue]
    );

    if (rows.length === 0) {
      return res.status(200).json({ message: 'If the account exists, a reset email has been sent.' });
    }

    const user = rows[0];
    if (user.status !== 'on') {
      return res.status(200).json({ message: 'If the account exists, a reset email has been sent.' });
    }

    const token = jwt.sign(
      {
        user_code: user.user_code,
        email: user.email,
        type: 'password_reset',
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    const resetLink = `${FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;
    const emailResult = await sendPasswordResetEmail(user, resetLink);

    if (!emailResult.sent) {
      return res.status(200).json({
        message: 'Password reset email is not configured. Use the provided reset link if available.',
        resetLink: emailResult.resetLink,
      });
    }

    res.status(200).json({ message: 'If the account exists, a reset email has been sent.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send password reset email' });
  }
});

router.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Token and new password are required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (typeof decoded !== 'object' || decoded.type !== 'password_reset') {
      return res.status(400).json({ error: 'Invalid password reset token' });
    }

    const { user_code } = decoded;
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const [result] = await pool.query(
      'UPDATE user SET password = ? WHERE user_code = ?',
      [hashedPassword, user_code]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    console.error(err);
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(400).json({ error: 'Invalid or expired password reset token' });
    }
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

console.log("Auth routes loaded");

router.get('/hello', (req, res) => {
  res.json({ message: 'Hello Auth' });
});
export default router;
