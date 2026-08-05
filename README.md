# HRM System (Persone HRM)

A custom-built HR Management system — migrated from a legacy PHP/MySQLi admin panel to a modern **Node.js/Express + MySQL** backend with a **Next.js** frontend. Includes employee management, role-based auth (Admin / Employee / Client), and a Zoho-style Project & Task management module.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express, mysql2 |
| Database | MySQL (hosted on Bluehost) |
| Auth | JWT (JSON Web Tokens), bcrypt for password hashing |
| Frontend | Next.js (App Router), Tailwind CSS |
| File uploads | Multer |
| Backend hosting | Render |
| Frontend hosting | Vercel (planned) |
| Package manager | pnpm (frontend), npm (backend) |

---

## Project Structure

```
hrm-system/
├── backend/
│   ├── db.js                  # MySQL connection pool
│   ├── server.js              # Express app entry point
│   ├── auth.js                # Login route (email OR username)
│   ├── seed.js                # Fills all tables with test data
│   ├── reset-admin-password.js
│   ├── middleware/
│   │   └── auth.js            # verifyToken, requireRole (JWT middleware)
│   ├── utils/
│   │   └── generateCode.js    # random unique_code generator
│   └── routes/
│       ├── employees.js       # Employee CRUD + /me
│       ├── departments.js
│       ├── designations.js
│       ├── clients.js         # Client accounts (admin-created, no self password change)
│       └── tasks/             # Project & Task module (Zoho-style)
│           ├── index.js       # wires all task-module routes together
│           ├── projects.js
│           ├── projectUsers.js
│           ├── taskLists.js
│           ├── tasks.js        # project-scoped task list + task-level ops (/:id, /me, /status, /files)
│           ├── allTasks.js     # GLOBAL "Tasks" menu listing (default status=open)
│           ├── tags.js
│           ├── dashboard.js
│           └── documents.js
├── frontend/                  # Next.js app
├── AUTH_API.md
├── EMPLOYEES_API.md
└── README.md                  (this file)
```

---

## Local Setup

### 1. Clone the repo
```bash
git clone https://github.com/clickthedemo/hrm-system.git
cd hrm-system
```

### 2. Backend
```bash
cd backend
npm install
```

Create a `.env` file (see [Environment Variables](#environment-variables) below).

Run the schema files (in order) via phpMyAdmin, then seed test data:
```bash
node seed.js
```

Start the server:
```bash
node server.js
```
Runs on `http://localhost:5000`.

### 3. Frontend
```bash
cd frontend
pnpm install
```

Create `.env.local` (see below), then:
```bash
pnpm dev
```
Runs on `http://localhost:3000`.

---

## Environment Variables

**`backend/.env`**
```
DB_HOST=162.214.80.37
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=your_mysql_database
PORT=5000
JWT_SECRET=your_long_random_secret_string
FRONTEND_URL=http://localhost:3000
```

**`frontend/.env.local`**
```
NEXT_PUBLIC_APP_NAME=Persone HRM
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_TOKEN_KEY=token
NEXT_PUBLIC_USER_KEY=user
```

> On production, `NEXT_PUBLIC_API_URL` points to the live Render URL instead of localhost.

---

## Live Deployment

| Service | URL |
|---|---|
| Backend API | `https://hrm-system-vajr.onrender.com/api` |
| Database | MySQL on Bluehost (Remote MySQL enabled) |

**Note:** Render's free tier sleeps after inactivity — the first request after idle time can take 20-30 seconds to respond. This is expected, not a bug.

---

## Authentication

- Login accepts **email OR username** (`identifier` field) + password.
- JWT token returned on success, expires after 8 hours.
- Every protected route requires: `Authorization: Bearer <token>`
- Three roles: `admin`, `employee`, `client` — enforced via `requireRole()` middleware.
- No public registration — accounts are created by an admin only (Add Employee / Add Client).
- Clients cannot change their own password — only admin can (re)create their login.

**Test accounts** (after running `seed.js`):
| Role | Email | Username | Password |
|---|---|---|---|
| Admin | admin@hrm.com | admin | admin123 |
| Employee | priya@hrm.com | priya.mehta | employee123 |

---

## Core Modules

### Employees
CRUD + self-profile (`/me`). See [`EMPLOYEES_API.md`](./EMPLOYEES_API.md).

### Departments & Designations
Simple reference tables (`tbl_departments`, `designations`) used as dropdowns when adding employees. Each has an auto-generated `unique_code`.

### Clients
Same shape as Employees (first name, last name, email, username, password) plus `company_name`. Linked to Projects via `projects.client_id`, so a client only ever sees tasks belonging to their own project(s).

### Projects & Tasks (Zoho-style)
- **Projects** — list (Active/Deactivated/All tabs), create, edit, activate/deactivate, delete.
- **Project Users** — assign employees to a project with a project-level role.
- **Task Lists** — buckets within a project's Tasks tab.
- **Tasks** — full CRUD, multiple tags, single primary owner + optional extra assignees, repeating/recurring tasks, file attachments, quick status change.
- **Global Tasks menu** (`GET /api/tasks`) — all tasks across all projects, defaults to `status=open`, separate from the project-scoped task list to avoid route conflicts.
- **Dashboard** — per-project widgets: task status breakdown, overdue items, team status table.
- **Documents** — file uploads scoped to a project.

Full endpoint list: see the Postman collections in the repo (`HRM_Task_Module.postman_collection.json`, `HRM-Departments-Designations.postman_collection.json`).

---

## Database Schema Overview

```
employees ──< users (role: admin/employee/client, links via employee_id OR client_id)
clients ──< users
tbl_departments ──< designations
projects ──< project_users >── employees
projects ──< task_lists ──< tasks ──< task_assignees >── employees
tasks ──< task_tags >── tags (scoped per project)
tasks ──< task_files
projects ──< project_documents
```

---

## Known Limitations / Not Yet Built

- Password reset / forgot password flow
- Refresh tokens (user must re-login after 8h token expiry)
- Attendance, Leave, and Payroll modules (planned, not started)
- Pagination on list endpoints
- Soft-delete (deletes are currently permanent)

---

## Team Workflow

- `main` branch is always kept stable/working — this is what gets deployed and what the frontend points to.
- New backend work happens on a feature branch, tested locally + via Postman, then merged into `main`.
- API changes are documented in `AUTH_API.md` / `EMPLOYEES_API.md` (and this README) before being handed off to the frontend developer.

## Prompt
I want to completely refactor my existing HRM System while keeping the current UI theme, colors, typography, and overall design language the same. The application should become more compact, modern, responsive, and production-ready without changing the branding. The system should now only contain the Projects, Tasks, Notifications, User Profiles, Authentication, Dashboard, and Settings modules, and all other unnecessary modules should be removed. The application must support only four roles: Super Admin, Project Manager, Employee, and Client, and every feature must be implemented with strict role-based permissions in both the frontend and backend.

The Super Admin should have complete access to the entire system, including creating, editing, deleting, viewing, assigning, removing, changing passwords, managing users, projects, tasks, clients, employees, notifications, comments, uploaded files, activity logs, and all settings. Super Admin should be able to create Employees and Project Managers by entering Full Name, Email, Username, Auto Generated Password, and selecting the role (Employee or Project Manager). Super Admin should have complete CRUD access over these users, be able to deactivate users, reset passwords, and manage everything in the system. Similarly, Super Admin should be able to create Clients using Full Name, Username, Email, and an Auto Generated Password, with complete CRUD functionality.

The Project Manager should only have access to Projects and Tasks. They should be able to create, edit, delete, and view projects, assign and remove employees from projects, assign and remove clients from projects, create and manage tasks, assign employees to tasks, update tasks, upload files, download files, and view comments. However, Project Managers must not be able to create, edit, delete, or manage Employees or Clients, change user passwords, or manage roles. They should only have permission to view those users wherever necessary.

The Employee should only be able to view projects assigned to them and work on tasks assigned to them. Employees should never see any Client information anywhere in the system. They should not know which Client created a task. Employees should only be able to view their assigned tasks, update task status, upload and download files, add comments, and view comments. They should never be able to create or delete projects, assign users, manage clients, or access employee management screens.

The Client should only be able to access their own projects and their own tasks. Clients must never see Employee information, employee lists, or employee profiles anywhere in the application. Clients should be able to create, edit, and view tasks but should not be able to assign employees or change task status. Whenever a Client creates a task, the Assigned Employee field should not be visible, the task should still be created successfully, and its status should automatically be set to Open. Later, only the Super Admin or Project Manager should assign employees to that task. Clients should be able to upload files and view comments, but they must not have any employee-related information visible.

The Project Module should be redesigned while keeping the same UI style. Instead of having a Project Owner field, there should be an Assign Employees field that supports multiple employees. This field should not be a traditional dropdown; instead, it should work like an autocomplete search. When the user starts typing an employee name, matching employee suggestions should immediately appear and allow multiple selection. The project creation screen should no longer open as a separate page; instead, it should open in a right-side drawer exactly like the Task module. The date picker currently only opens when clicking the calendar icon; this should be changed so clicking anywhere inside the date field opens the calendar. After opening a project, the Users tab should contain an Assign Employee button that allows Super Admins and Project Managers to assign or remove employees from the project. Alongside the Users tab, there should be another Clients tab where Super Admins and Project Managers can assign, remove, create, edit, and manage clients related to that project.

The Task Module should continue to work similarly but with role-based improvements. When creating a task, the Employee selection should only display employees assigned to that particular project. It must never show all employees in the system. Super Admins should have complete CRUD functionality for tasks. Project Managers should also have full CRUD functionality. Employees should only be able to view assigned tasks, update task status, upload files, download files, and manage comments. Clients should only be able to create, edit, and view tasks, while assignment and status updates remain restricted to Super Admins and Project Managers. Employee screens must never reveal Client information, including Client Name, Email, Company, or any indication that the task was created by a Client.

The Comment System should continue working but must respect role visibility. Employees should still be able to add comments that Clients can read. However, notification messages should never expose employee names to Clients. For example, instead of sending "Meet left a comment" or "Meet updated the task," Clients should receive messages such as "Developer left a comment" or "Developer updated the task." Super Admins and Project Managers should continue seeing the real employee names in notifications and comments.

Separate Profile pages should be created for every role, including Super Admin, Project Manager, Employee, and Client. Each profile should contain an avatar, personal information, email, username, role, last login information, assigned projects, assigned tasks, activity summary, and password management wherever allowed. Only Super Admins should have permission to change passwords for every user, including themselves. The Change Password screen should include password generation, password strength indicators, copy password functionality, and show/hide password support.

A complete Notification System should be implemented with both in-app notifications and real email notifications. Notifications should be triggered whenever a project is assigned or removed, a task is created, assigned, reassigned, updated, completed, commented on, or when files are uploaded or deleted. Notifications should also be sent for password resets, account creation, project assignment, employee assignment, client assignment, and every important activity. Notification visibility must follow role permissions. For email delivery, implement a proper production-ready solution using Nodemailer with SMTP, Resend, or SendGrid, and create professional HTML email templates with branding, action details, timestamps, and relevant action buttons.

The backend should be completely refactored into a clean architecture using Controllers, Services, Validation, Middleware, RBAC middleware, centralized error handling, database transactions, and audit logging. Every API must validate permissions on the backend regardless of frontend restrictions. The MySQL database should also be redesigned with proper foreign keys, indexes, cascading rules, unique constraints, normalized relationships, migration scripts, and seed data. The frontend should use reusable TypeScript types, reusable components, reusable hooks, reusable drawers, reusable tables, autocomplete components, date pickers, proper API abstraction, optimized rendering, loading skeletons, empty states, responsive layouts, confirmation dialogs, toast notifications, and accessibility improvements while preserving the existing design language.

Additionally, implement a role-based dashboard, global search with autocomplete, activity timeline, recent notifications, recent projects, recent tasks, drag-and-drop uploads, file preview, image preview, PDF preview, bulk employee assignment, bulk client assignment, bulk task assignment, pagination, filtering, sorting, soft delete where appropriate, audit logs, login history, forgot password, remember me, session expiry, standardized API responses, proper validation messages, clean folder structure, SQL migration scripts, complete documentation, performance optimization, and responsive design for desktop, tablet, and mobile devices. The final application should be production-ready, secure, scalable, maintainable, and fully consistent across the frontend, backend, and database while preserving the existing UI theme and design language.
