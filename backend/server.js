// server.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './db.js';
import authRouter from './routes/auth.js';
import employeesRouter from './routes/employees.js';
import clientsRouter from './routes/clients.js';
import notificationsRouter from './routes/notifications.js';
import projectRoutes from './routes/tasks/index.js';
import departmentsRouter from './routes/departments.js';
import designationsRouter from './routes/designations.js';
import { verifyToken, requireRole } from './middleware/auth.js';

const app = express();

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Lightweight logging for auth routes to help diagnose request routing issues
app.use((req, res, next) => {
  try {
    if (req.url && req.url.startsWith('/api/auth')) {
      console.log('AUTH ROUTE CALL:', req.method, req.url, 'Headers:', {
        authorization: req.headers['authorization'],
        'content-type': req.headers['content-type'],
      });
    }
  } catch (e) {
    // ignore logging errors
  }
  next();
});
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRouter); // so POST /login becomes POST /api/auth/login
app.use('/api/employees', employeesRouter);
app.use('/api/departments', departmentsRouter);
app.use('/api/designations', designationsRouter);
app.use('/api/clients', clientsRouter);
app.use('/api/notifications', notificationsRouter);

// projectRoutes (routes/tasks/index.js) already mounts everything internally:
// /api/projects, /api/projects/:projectId/users, /api/projects/:projectId/tasks,
// /api/tasks/:id, /api/tasks/me, etc. — mounted ONCE here, no duplicate needed.
app.use('/api', projectRoutes);

app.get('/', (req, res) => {
  res.send('HRM API running');
});

app.get('/api/test-protected', verifyToken, (req, res) => {
  res.json({ message: 'You are authenticated!', user: req.user });
});

app.get('/api/test-admin-only', verifyToken, requireRole('admin'), (req, res) => {
  res.json({ message: 'You are an admin!', user: req.user });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Daily Task Reminders Scheduler
import { sendDailyReminders } from './helpers/emailNotifications.js';
let lastRemindersDate = null;
setInterval(() => {
  const now = new Date();
  const dateStr = now.toDateString();
  if (now.getHours() >= 9 && lastRemindersDate !== dateStr) {
    lastRemindersDate = dateStr;
    sendDailyReminders().catch(err => console.error('Daily Reminders Error:', err));
  }
}, 60000);

// Add admin route to trigger reminders manually
app.post('/api/test-reminders', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    await sendDailyReminders();
    res.json({ message: 'Daily reminders triggered manually' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
