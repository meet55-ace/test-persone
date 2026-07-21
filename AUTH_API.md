# Auth API

**Base URL:** `http://localhost:5000/api`

---

## Login

```
POST /auth/login
```

No token required for this route.

**Body:**
```json
{
  "email": "admin@hrm.com",
  "password": "admin123"
}
```

**Success — 200:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@hrm.com",
    "role": "admin",
    "employee_id": null
  }
}
```

**Error — 400 (missing fields):**
```json
{ "error": "Email and password are required" }
```

**Error — 401 (wrong credentials):**
```json
{ "error": "Invalid email or password" }
```

### Frontend logic
- `role: "admin"` → redirect to admin dashboard
- `role: "employee"` → redirect to employee dashboard
- Store `token` — required as `Authorization: Bearer <token>` on every other request
- Token expires after 8 hours — if any request returns 401 with an expired/invalid token, redirect back to login

### Sample test accounts
| Email | Password | Role |
|---|---|---|
| admin@hrm.com | admin123 | admin |
| priya@hrm.com | priya123 | employee |

### Not built yet
- Register page — **not needed**. Only admin creates employee logins (see Employees API → Add Employee).
- Forgot password / reset flow
- Refresh tokens
