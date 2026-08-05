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

