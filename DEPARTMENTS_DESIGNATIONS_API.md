# Departments & Designations API

Base path: `/api`

Full CRUD for departments and designations — the same lookup data that
feeds the Add/Edit Employee dropdowns. Mirrors the legacy `tbl_departments`
/ `designations` tables and behavior of the old PHP admin panel (department
dropdown change → designation dropdown reloads, filtered).

`GET` routes: any logged-in user (employees need these too, for their own
profile forms). `POST` / `PUT` / `DELETE`: **admin only**.

---

## Departments

### POST /api/departments — admin only
```json
{ "department_name": "Digital Marketing" }
```
Auto-generates a `unique_code`. Response — `201`:
```json
{
  "message": "Department created successfully",
  "department": { "unique_code": "aB3xQ9kLmZp1s7T", "department_name": "Digital Marketing" }
}
```

### GET /api/departments
```json
[
  { "unique_code": "fqtluhfrYx9aJJP", "department_name": "Web Development" },
  { "unique_code": "dKXNa3bChe8zZ7w", "department_name": "Web Design" }
]
```

### PUT /api/departments/:unique_code — admin only
```json
{ "department_name": "Digital Marketing & Growth" }
```

### DELETE /api/departments/:unique_code — admin only
```json
{ "message": "Department deleted successfully" }
```

### Errors
| Status | Reason |
|---|---|
| 400 | Missing `department_name` |
| 404 | No department with that `unique_code` |
| 409 | Duplicate `unique_code` (extremely rare — auto-generated) |
| 500 | Server/DB error |

---

## Designations

### POST /api/designations — admin only
```json
{
  "department_id": "fqtluhfrYx9aJJP",
  "designation_name": "Digital Marketing Executive"
}
```
`department_id` must be an existing department's `unique_code` — the API
checks this exists before creating the designation. Response — `201`:
```json
{
  "message": "Designation created successfully",
  "designation": {
    "unique_code": "kR7zN2pQwXs9Ld1",
    "department_id": "fqtluhfrYx9aJJP",
    "designation_name": "Digital Marketing Executive"
  }
}
```

### GET /api/designations
Optional `?department_id=<unique_code>` filter — omit to get every
designation across all departments.
```json
[
  { "unique_code": "zVJEyxsrugS9Nj3", "department_id": "fqtluhfrYx9aJJP", "designation_name": "PHP/WordPress Developer" }
]
```

### PUT /api/designations/:unique_code — admin only
```json
{ "designation_name": "Sr. Digital Marketing Executive" }
```
`department_id` is optional here — include it only if you want to move
the designation to a different department; the API validates the new
`department_id` exists before applying it.

### DELETE /api/designations/:unique_code — admin only
```json
{ "message": "Designation deleted successfully" }
```

### Errors
| Status | Reason |
|---|---|
| 400 | Missing `department_id` / `designation_name` (create), or missing `designation_name` (update) |
| 404 | Department/designation not found |
| 409 | Duplicate `unique_code` (extremely rare — auto-generated) |
| 500 | Server/DB error |

---

## Frontend usage (Add Department/Designation section)

1. **Departments admin screen**: `POST /api/departments` to create,
   `GET /api/departments` to list, `PUT`/`DELETE` with `:unique_code` to
   edit/remove.
2. **Designations admin screen**: same pattern, but `POST`/`PUT` need a
   valid `department_id` (a department's `unique_code`).
3. **Add/Edit Employee form dropdowns**: call `GET /api/departments` for
   the Department dropdown; when the admin picks one, call
   `GET /api/designations?department_id={selected unique_code}` to
   populate the Designation dropdown (same as the old PHP AJAX flow).
4. Submit the selected `unique_code` values as `department_id` /
   `designation_id` when creating/updating an employee (see
   EMPLOYEES_API.md) — stored as plain strings, matching the legacy schema.

```js
// Example (vanilla fetch, using the apiFetch() helper from earlier)
const departments = await apiFetch('/api/departments');
const designations = await apiFetch(`/api/designations?department_id=${selectedDeptCode}`);

// Admin creating a new department:
await apiFetch('/api/departments', { method: 'POST', body: { department_name: 'Digital Marketing' } });

// Admin creating a new designation under it:
await apiFetch('/api/designations', {
  method: 'POST',
  body: { department_id: newDeptCode, designation_name: 'Digital Marketing Executive' },
});
```
