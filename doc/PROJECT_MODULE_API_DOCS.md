# Project Module — API Documentation
(Zoho Projects style — matches the screens you shared: Projects list, Project Dashboard/Tasks/Users/Documents tabs, Add Task modal)

Base URL: `/api`
Auth: send `Authorization: Bearer <token>` on every request (same as your existing HRM login).
`verifyToken` = must be logged in. `requireRole('admin')` = Administrator only (matches "Miraj Mor - Administrator" in your screenshot). Employees can still **view** most things, only admins can create/edit/delete.

---

## 1. PROJECTS (list screen — Active Projects / Deactivated projects tabs)

### Create Project
`POST /api/projects` — admin only
```json
// Request
{
  "name": "Rooftech Hawkes Bay Limited",
  "description": "Roofing client website + CRM",
  "owner_id": 7,
  "start_date": "2026-07-01",
  "end_date": "2026-12-31"
}
```
```json
// Response 201
{
  "message": "Project created successfully",
  "project": {
    "id": 22,
    "project_code": "GR-22",
    "name": "Rooftech Hawkes Bay Limited",
    "description": "Roofing client website + CRM",
    "owner_id": 7,
    "start_date": "2026-07-01",
    "end_date": "2026-12-31",
    "status": "active"
  }
}
```

### List Projects (Active / Deactivated tabs)
`GET /api/projects?status=active`
```json
// Response 200
[
  {
    "id": 22,
    "project_code": "GR-22",
    "project_name": "Rooftech Hawkes Bay Limited",
    "owner_name": "Miraj Mor",
    "users": 4,
    "tasks": { "total": 12, "percent_complete": 100 },
    "issues": 0,
    "start_date": "2026-07-01",
    "end_date": "2026-12-31",
    "status": "active"
  },
  {
    "id": 21,
    "project_code": "GR-21",
    "project_name": "Essen Global",
    "owner_name": "Miraj Mor",
    "users": 3,
    "tasks": { "total": 4, "percent_complete": 100 },
    "issues": 0,
    "start_date": "2026-06-01",
    "end_date": "2026-08-30",
    "status": "active"
  }
]
```
This maps 1:1 to your screenshot columns: **ID, Project Name, %, Owner, Status, Tasks (with progress bar), Phases, Issues**.

### Get Single Project (header bar: "GR-22 Rooftech Hawkes Bay Limited")
`GET /api/projects/22`

### Update Project
`PUT /api/projects/22` — admin only — same body shape as Create.

### Activate / Deactivate Project (the two tabs)
`PATCH /api/projects/22/status` — admin only
```json
{ "status": "deactivated" }
```

### Delete Project
`DELETE /api/projects/22` — admin only

---

## 2. USERS TAB (inside a project)
Matches your screenshot columns exactly: **User Name, Email ID, Role, Project Role, Portal Role**

### List Users on a Project
`GET /api/projects/22/users`
```json
[
  { "project_user_id": 1, "employee_id": 6, "user_name": "Bhumi Prajapati", "email_id": "bhumi@greencu...", "role": "emp", "project_role": "Employee", "portal_role": "Employee" },
  { "project_user_id": 2, "employee_id": 5, "user_name": "Jainam S", "email_id": "jainam@greenc...", "role": "emp", "project_role": "Employee", "portal_role": "Employee" },
  { "project_user_id": 3, "employee_id": 7, "user_name": "Miraj Mor", "email_id": "miraj@greencu...", "role": "admin", "project_role": "Project Owner", "portal_role": "Portal Owner" },
  { "project_user_id": 4, "employee_id": 8, "user_name": "Riyank Patel", "email_id": "riyank-develope...", "role": "emp", "project_role": "Employee", "portal_role": "Employee" }
]
```
> `role` comes straight from `employees.role` (admin/emp) — this is what the UI should show as "Administrator"/"Employee" in the **Role** column.

### Add Users to Project ("Add Users" button)
`POST /api/projects/22/users` — admin only
```json
{ "employee_ids": [5, 6, 8], "project_role": "Employee", "portal_role": "Employee" }
```

### Change a Member's Role
`PUT /api/projects/22/users/6` — admin only
```json
{ "project_role": "Manager", "portal_role": "Employee" }
```

### Remove a Member
`DELETE /api/projects/22/users/6` — admin only

---

## 3. TASKS TAB (list + "Add Task" modal)

### Task Lists ("Group By: Task List", "Add Task List")
`GET /api/projects/22/task-lists`
```json
[
  { "id": 1, "project_id": 22, "name": "General", "sort_order": 0, "tasks_total": 12, "tasks_completed": 12 }
]
```
`POST /api/projects/22/task-lists` — admin only
```json
{ "name": "Design Phase" }
```

### Create Task ("Add Task" modal — every field on your screenshots)
`POST /api/projects/22/tasks` — admin only
```json
{
  "task_name": "Design homepage mockup",
  "description": "<p>Include hero banner and services section</p>",
  "task_list_id": 1,
  "owner_id": 6,
  "start_date": "2026-07-25",
  "due_date": "2026-07-30",
  "priority": "high",
  "tags": ["design", "urgent"],
  "reminder": "1_day_before",
  "is_repeating": false
}
```
```json
// Response 201
{ "message": "Task created successfully", "task_id": 145 }
```

### List Tasks ("All Open" view, grouped by list)
`GET /api/projects/22/tasks?status=open`
```json
[
  {
    "id": 145,
    "task_name": "Design homepage mockup",
    "task_list_id": 1,
    "task_list_name": "General",
    "start_date": "2026-07-25",
    "due_date": "2026-07-30",
    "priority": "high",
    "status": "open",
    "percent_complete": 0,
    "owner_name": "Bhumi Prajapati",
    "tags": "design, urgent"
  }
]
```

### Get Task Detail
`GET /api/tasks/145`

### Update Task
`PUT /api/tasks/145` — admin, client, or employee
* **Admin**: Can update all fields (task name, list, description, priority, dates, assignees, etc.).
* **Client**: Can only update task name and description, and only if the task is still in `pending` status with no assignees.
* **Employee**: Can only update the `status` and `percent_complete` fields, and only if they are assigned to the task.

### Quick Status Change (checkbox / drag-drop)
`PATCH /api/tasks/145/status` — any logged-in user with task access
```json
{ "status": "completed" }
```

### Delete Task
`DELETE /api/tasks/145` — admin only

### Attach a File ("Drop files or add attachments here…")
`POST /api/tasks/145/files` — admin only — `multipart/form-data`, field name `file`

### Remove a File
`DELETE /api/tasks/145/files/9` — admin only

### My Tasks (employee's own dashboard, across all projects)
`GET /api/tasks/me`

---

## 4. TAGS (autocomplete on the "Tags" field in Add Task)
`GET /api/projects/22/tags`
`POST /api/projects/22/tags` — admin only
```json
{ "tag_name": "urgent", "color": "#ff5252" }
```
`DELETE /api/projects/22/tags/3` — admin only

---

## 5. DASHBOARD TAB
`GET /api/projects/22/dashboard`
```json
{
  "task_status": [
    { "status": "completed", "count": 12 }
  ],
  "overdue_work_items": {
    "tasks": [],
    "issues": [],
    "total": 0
  },
  "team_status": [
    {
      "employee_id": 6, "user_name": "Bhumi Prajapati",
      "tasks_overdue": 0, "tasks_today": 0, "tasks_all_open": 0,
      "issues_overdue": 0, "issues_today": 0, "issues_all_open": 0
    },
    {
      "employee_id": 5, "user_name": "Jainam S",
      "tasks_overdue": 0, "tasks_today": 0, "tasks_all_open": 0,
      "issues_overdue": 0, "issues_today": 0, "issues_all_open": 0
    }
  ],
  "issues_status": []
}
```
This single call feeds all 4 dashboard widgets: **Task Status pie, Overdue Work Items, Team Status table, Issues Status pie.**

---

## 6. DOCUMENTS TAB
`GET /api/projects/22/documents`
`POST /api/projects/22/documents` — admin only — `multipart/form-data`, field name `file`
`DELETE /api/projects/22/documents/4` — admin only

---

## 7. PHASES TAB
`GET /api/projects/22/phases`
`POST /api/projects/22/phases` — admin only
```json
{ "phase_name": "Development", "start_date": "2026-08-01", "end_date": "2026-09-15", "status": "not_started" }
```
`PUT /api/projects/22/phases/2` — admin only
`DELETE /api/projects/22/phases/2` — admin only

---

## 8. ISSUES (feeds the "Issues" column on Projects list)
`GET /api/projects/22/issues?status=open`
`POST /api/projects/22/issues` — admin only
```json
{ "title": "Login button not working on mobile", "description": "Safari iOS only", "severity": "high", "assigned_to": 6 }
```
`PUT /api/projects/22/issues/9` — admin only
`DELETE /api/projects/22/issues/9` — admin only

---

## File Map (what goes where in your Node project)
```
routes/tasks/
  index.js          <- mounts everything, import this ONE file in app.js
  projects.js        /api/projects
  projectUsers.js     /api/projects/:projectId/users
  taskLists.js        /api/projects/:projectId/task-lists
  tasks.js            /api/projects/:projectId/tasks  +  /api/tasks/:id (direct)
  tags.js             /api/projects/:projectId/tags
  dashboard.js        /api/projects/:projectId/dashboard
  documents.js        /api/projects/:projectId/documents
  phases.js           /api/projects/:projectId/phases
  issues.js           /api/projects/:projectId/issues
```
In your `app.js`:
```js
import projectModuleRoutes from './routes/tasks/index.js';
app.use('/api', projectModuleRoutes);
```

## Database
Run `project_module_schema.sql` against `clickthe_HRM_SYSTEM_NEW` — it only **adds** new tables
(`projects`, `project_users`, `task_lists`, `tasks`, `task_assignees`, `task_files`, `tags`, `task_tags`,
`project_documents`, `phases`, `issues`). It does not touch your existing `employees`, `user`,
`tbl_departments`, `designations` tables — it just references `employees.id` as the person doing
things (owner, assignee, uploader, etc.), same as your Postman collection's `Employees` endpoints.

## Notes / assumptions I made (flag these to the client if anything differs)
1. **Owner is single-select** on Add Task (matches your screenshot's one "Select User" dropdown) —
   not multi-assignee. I kept a `task_assignees` table underneath in case you need multi-assignee later;
   it's optional and safe to ignore.
2. **Role vs Project Role vs Portal Role**: `Role` = the employee's system-wide role (Administrator/Employee
   from your HRM `employees` table). `Project Role` and `Portal Role` are project-specific labels stored
   in `project_users` (defaults to "Project Owner"/"Portal Owner" for whoever creates the project, "Employee"
   for everyone else added later) — this matched what I saw in your Users tab screenshot.
3. Every "admin only" route uses your existing `requireRole('admin')` middleware — same pattern as your
   current `tasks.js`/`projects.js`, so nothing new to wire up on the auth side.
