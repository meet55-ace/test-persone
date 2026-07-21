# Employees API

**Base URL (local):** `http://localhost:5000/api`
**Base URL (live):** `https://hrm-system-vajr.onrender.com/api`

All routes below require:
```
Authorization: Bearer <token>
```

| Status | Meaning |
|---|---|
| 401 | No token / invalid or expired token |
| 403 | Valid token, but wrong role for this route |
| 404 | Employee not found |
| 409 | Email or username already exists |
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
  "first_name": "Priya",
  "last_name": "Mehta",
  "email": "priya@hrm.com",
  "username": "priya.mehta",
  "password": "priya123"
}
```
Required: `first_name`, `email`, `username`, `password`. Optional: `last_name`.

**Success — 201:**
```json
{
  "message": "Employee created successfully",
  "employee": {
    "id": 2,
    "first_name": "Priya",
    "last_name": "Mehta",
    "email": "priya@hrm.com",
    "username": "priya.mehta"
  }
}
```

**Error — 409 (duplicate email or username):**
```json
{ "error": "An account with this email or username already exists" }
```

**Error — 400 (missing fields):**
```json
{ "error": "First name, email, username, and password are required" }
```

---

## 2. List All Employees (Admin only)

```
GET /employees
```

**Success — 200:**
```json
[
  { "id": 2, "first_name": "Priya", "last_name": "Mehta", "email": "priya@hrm.com", "username": "priya.mehta" },
  { "id": 1, "first_name": "Aarav", "last_name": "Shah", "email": "aarav@hrm.com", "username": "aarav.shah" }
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
  "first_name": "Priya",
  "last_name": "Mehta",
  "email": "priya@hrm.com",
  "username": "priya.mehta"
}
```

**Error — 400 (called with an admin token):**
```json
{ "error": "Admin accounts are not linked to an employee record" }
```

---

## 4. Update Employee (Admin only)

Updates name always. Email/username only update if provided in the body.

```
PUT /employees/:id
```
Example: `PUT /employees/2`

**Body (name only):**
```json
{
  "first_name": "Priya",
  "last_name": "Mehta Updated"
}
```

**Body (also changing email/username):**
```json
{
  "first_name": "Priya",
  "last_name": "Mehta",
  "email": "priya.new@hrm.com",
  "username": "priya.new"
}
```
`first_name` is required on every call.

**Success — 200:**
```json
{
  "message": "Employee updated successfully",
  "employee": { "id": 2, "first_name": "Priya", "last_name": "Mehta Updated" }
}
```

**Error — 404:**
```json
{ "error": "Employee not found" }
```

**Error — 409 (email/username taken by someone else):**
```json
{ "error": "Email or username already in use" }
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

⚠️ **This is permanent** — no soft-delete/archive exists yet. Confirm with the user before calling this in the UI.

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
- Password change/reset after creation
- Pagination/search/filtering on the list endpoint
- Soft delete / archive instead of hard delete
- Extended profile fields (department, position, family, bank details, etc. — designed earlier, not yet re-added to this simplified schema)
