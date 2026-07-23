// routes/tasks/index.js
// Wires every Project Module route onto the main Express app.
// In your main app.js / server.js, replace your old project/task mounting with:
//
//   import projectRoutes from './routes/tasks/index.js';
//   app.use('/api', projectRoutes);
//
import { Router } from 'express';

import projects from './projects.js';
import projectUsers from './projectUsers.js';
import taskLists from './taskLists.js';
import tasks from './tasks.js';
import tags from './tags.js';
import dashboard from './dashboard.js';
import documents from './documents.js';
import phases from './phases.js';
import issues from './issues.js';

const router = Router();

// Top-level projects CRUD: /api/projects, /api/projects/:id, /api/projects/:id/status
router.use('/projects', projects);

// Everything nested under a project uses { mergeParams: true } so :projectId
// from the parent path is available inside the child router's req.params.
router.use('/projects/:projectId/users', projectUsers);
router.use('/projects/:projectId/task-lists', taskLists);
router.use('/projects/:projectId/tasks', tasks);
router.use('/projects/:projectId/tags', tags);
router.use('/projects/:projectId/dashboard', dashboard);
router.use('/projects/:projectId/documents', documents);
router.use('/projects/:projectId/phases', phases);
router.use('/projects/:projectId/issues', issues);

// Task-level direct operations that are NOT scoped to a single project path,
// e.g. GET /api/tasks/me, GET /api/tasks/:id, PUT /api/tasks/:id, PATCH status, files.
// tasks.js already defines all of these on the same router, so it's reused here too.
router.use('/tasks', tasks);

export default router;
