// routes/tasks/index.js
import { Router } from 'express';

import projects from './projects.js';
import projectUsers from './projectUsers.js';
import taskLists from './taskLists.js';
import tasks from './tasks.js';
import allTasks from './allTasks.js';
import tags from './tags.js';
import dashboard from './dashboard.js';
import documents from './documents.js';
import { resolveProjectId } from './projectHelpers.js';

const router = Router();

// Top-level projects CRUD: /api/projects, /api/projects/:id, /api/projects/:id/status
router.use('/projects', projects);

// Everything nested under a project uses { mergeParams: true }
router.use('/projects/:projectId/users', resolveProjectId, projectUsers);
router.use('/projects/:projectId/task-lists', resolveProjectId, taskLists);
router.use('/projects/:projectId/tasks', resolveProjectId, tasks);
router.use('/projects/:projectId/tags', resolveProjectId, tags);
router.use('/projects/:projectId/dashboard', resolveProjectId, dashboard);
router.use('/projects/:projectId/documents', resolveProjectId, documents);

// IMPORTANT: allTasks is mounted FIRST at /tasks — this is what powers the
// standalone "Tasks" menu (GET /api/tasks, all projects together, default status=open).
// Because it's mounted first, Express matches its GET '/' before ever reaching
// tasks.js's own (project-scoped) GET '/' handler — so there's no conflict,
// and no need to touch tasks.js at all.
router.use('/tasks', allTasks);

// tasks.js still handles everything else under /tasks that ISN'T the bare GET '/':
// GET /tasks/me, GET /tasks/:id, PUT /tasks/:id, PATCH /tasks/:id/status, files, DELETE.
router.use('/tasks', tasks);

export default router;
