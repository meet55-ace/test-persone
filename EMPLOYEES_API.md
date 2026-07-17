# Employees API

**Base URL:** `http://localhost:5000/api`

All routes below require:
```
Authorization: Bearer <token>
```

| Status | Meaning |
|---|---|
| 401 | No token / invalid or expired token |
| 403 | Valid token, but wrong role for this route |
| 404 | Employee not found |
| 500 | Server error |

---

## 1. Add Employee (Admin only)

Creates the employee record AND their login in one call. There is no separate register step.

```
POST /employees
```

**Body:**
```json
{
  "name": "Priya Mehta",
  "department": "HR",
  "position": "HR Executive",
  "joining_date": "2023-01-15",
  "email": "priya@hrm.com",
  "password": "priya123"
}
```
Required: `name`, `email`, `password`. Optional: `department`, `position`, `joining_date`.

**Success — 201:**
```json
{
  "message": "Employee created successfully",
  "employee": {
    "id": 2,
    "name": "Priya Mehta",
    "department": "HR",
    "position": "HR Executive",
    "joining_date": "2023-01-15",
    "email": "priya@hrm.com"
  }
}
```

**Error — 409 (duplicate email):**
```json
{ "error": "An account with this email already exists" }
```

**Error — 400 (missing fields):**
```json
{ "error": "Name, email, and password are required" }
```

---

## 2. List All Employees (Admin only)

```
GET /employees
```

**Success — 200:**
```json
[
  { "id": 2, "name": "Priya Mehta", "department": "HR", "position": "HR Executive", "joining_date": "2023-01-15" },
  { "id": 1, "name": "Aarav Shah", "department": "Engineering", "position": "Backend Developer", "joining_date": "2023-01-15" }
]
```

---

## 3. Get My Own Data (Any logged-in user)

```
GET /employees/me
```

No parameters needed — the server reads `employee_id` from the token itself.

**Success — 200 (employee):**
```json
{
  "id": 2,
  "name": "Priya Mehta",
  "department": "HR",
  "position": "HR Executive",
  "joining_date": "2023-01-15"
}
```

**Error — 400 (called with an admin token):**
```json
{ "error": "Admin accounts are not linked to an employee record" }
```

---

## 4. Update Employee (Admin only)

Updates employee details only — does **not** change their email or password.

```
PUT /employees/:id
```
Example: `PUT /employees/2`

**Body:**
```json
{
  "name": "Priya Mehta",
  "department": "HR",
  "position": "Senior HR Executive",
  "joining_date": "2023-01-15"
}
```
`name` is required. Others optional (send the full object to avoid clearing fields, since this replaces all four columns).

**Success — 200:**
```json
{
  "message": "Employee updated successfully",
  "employee": {
    "id": 2,
    "name": "Priya Mehta",
    "department": "HR",
    "position": "Senior HR Executive",
    "joining_date": "2023-01-15"
  }
}
```

**Error — 404:**
```json
{ "error": "Employee not found" }
```

---

## 5. Delete Employee (Admin only)

Deletes the employee record AND their login together.

```
DELETE /employees/:id
```
Example: `DELETE /employees/2`

**Success — 200:**
```json
{ "message": "Employee deleted successfully" }
```

**Error — 404:**
```json
{ "error": "Employee not found" }
```

⚠️ **This is permanent** — no soft-delete/archive exists yet. Confirm with the user before calling this in the UI (e.g. a confirmation modal).

---

## Quick reference

| Endpoint | Method | Role | Purpose |
|---|---|---|---|
| `/employees` | POST | admin | Add employee (+ login) |
| `/employees` | GET | admin | List all employees |
| `/employees/me` | GET | any logged-in user | Get own record |
| `/employees/:id` | PUT | admin | Update employee details |
| `/employees/:id` | DELETE | admin | Delete employee + login |

## Not built yet
- Changing an employee's email/password after creation
- Pagination/search/filtering on the list endpoint
- Soft delete / archive instead of hard delete
