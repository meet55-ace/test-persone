# Auth API

Base path: `/api/auth`

## POST /api/auth/login

Logs in an admin or employee. Both use the same `user` table — the
`user_type` field (`admin` vs `user`) and `role` field decide access level.

### Request body
```json
{
  "identifier": "riyaben",
  "password": "Employee@123"
}
```
`identifier` can be either the `user_name` or the `email` — the API checks both.
(`email` / `username` keys are also accepted instead of `identifier`, for
frontend flexibility.)

### Success response — `200`
```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "id": 5,
    "user_code": "aB3xQ9kLmZp1s7T",
    "user_name": "riyaben",
    "email": "riyaben@example.com",
    "first_name": "Riyaben",
    "last_name": "Patel",
    "role": "emp",
    "user_type": "user",
    "photo": null
  }
}
```

Use the `token` as a Bearer token on every other request:
```
Authorization: Bearer <token>
```

### Error responses
| Status | Reason |
|---|---|
| 400 | Missing identifier or password |
| 401 | Wrong identifier/password, or account has no password set yet |
| 403 | Account `status` is not `'on'` (disabled) |
| 500 | Server/DB error |

### Notes
- Token expires in **8 hours** (`expiresIn: '8h'`).
- JWT payload contains `id, user_code, user_name, email, role, user_type` —
  `user_code` is what links this login to an `employees` row
  (`employees.unique_code = user.user_code`).
- There's no `/register` endpoint on purpose — logins are only created
  through `POST /api/employees` (admin creates employee + login together).
  The very first admin account must be created with `seed-admin.js`
  (see project root) since a brand-new database has no admin to log in as.
