# Auth API

**Base URL (local):** `http://localhost:5000/api`
**Base URL (live):** `https://hrm-system-vajr.onrender.com/api`

---

## Login

```
POST /auth/login
```

No token required for this route. Login is always by **email** (not username), for both admin and employee accounts.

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
  "success": true,
  "message": "Login successful.",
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
{ "success": false, "message": "Email and password are required." }
```

**Error — 401 (wrong credentials):**
```json
{ "success": false, "message": "Invalid email or password." }
```

### Frontend logic
- `role: "admin"` → redirect to admin dashboard
- `role: "employee"` → redirect to employee dashboard
- Store `token` — required as `Authorization: Bearer <token>` on every other request
- Token expires after 8 hours — if any request returns 401 with an expired/invalid token, redirect back to login

### Important — Render free tier
The live backend sleeps after inactivity. The **first** request after a period of no traffic can take 20-30 seconds to respond while it wakes up — this is expected, not a bug. Show a loading state on login for this.

### Sample test accounts
| Email | Password | Role |
|---|---|---|
| admin@hrm.com | admin123 | admin |
| (created via Add Employee) | (set at creation) | employee |

### Not built yet
- Register page — **not needed**. Only admin creates employee logins (see Employees API → Add Employee).
- Forgot password / reset flow
- Refresh tokens
