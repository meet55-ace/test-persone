// server.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './db.js';
import authRouter from './routes/auth.js';
import employeesRouter from './routes/employees.js';
import projectsRouter from './routes/tasks/projects.js';
import tasksRouter from './routes/tasks/tasks.js';
import departmentsRouter from './routes/departments.js';
import designationsRouter from './routes/designations.js';
import { verifyToken, requireRole } from './middleware/auth.js';

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json()); // lets req.body work for JSON requests

app.use('/api/auth', authRouter); // so POST /login becomes POST /api/auth/login
app.use('/api/employees', employeesRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/departments', departmentsRouter);
app.use('/api/designations', designationsRouter);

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
  