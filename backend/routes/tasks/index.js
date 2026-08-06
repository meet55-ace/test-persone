import { Router } from 'express';
import projects from './projects.js';
import projectUsers from './projectUsers.js';
import taskLists from './taskLists.js';
import tasks from './tasks.js';
import allTasks from './allTasks.js';
import taskAssignees from './taskAssignees.js';
import dashboard from './dashboard.js';
import documents from './documents.js';
import ProjectDashboard from './project-dashboard.js';
import projectClients from './projectClients.js';
import { resolveProjectId } from './projectHelpers.js';

const router = Router();

// Public API identifiers are unique codes. Numeric primary keys stay internal.
router.use('/projects', projects);
router.use('/projects/:projectCode/users', resolveProjectId, projectUsers);
router.use('/projects/:projectCode/clients', resolveProjectId, projectClients);
router.use('/projects/:projectCode/task-lists', resolveProjectId, taskLists);
router.use('/projects/:projectCode/tasks', resolveProjectId, tasks);
router.use('/projects/:projectCode/dashboard', resolveProjectId, dashboard);
router.use('/projects/:projectCode/documents', resolveProjectId, documents);
router.use('/projects/:projectCode/prdash', resolveProjectId, ProjectDashboard);
router.use('/tasks', allTasks);
router.use('/tasks', taskAssignees);
router.use('/tasks', tasks);

export default router;
