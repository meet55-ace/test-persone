# Employees API

Base path: `/api/employees`

All routes require `Authorization: Bearer <token>` (see AUTH_API.md).
Routes marked **admin only** additionally require `user_type = 'admin'`
(or `role = 'admin'`) on the logged-in account.

Every employee is stored across two tables that mirror the legacy PHP
system:
- `employees` — full HR profile (60+ fields: personal, bank, family, docs)
- `user` — login (`user_name`, `email`, `password`, `role`, `user_type`)

They are linked by `employees.unique_code = user.user_code` (a random
string), **not** by matching integer IDs.

---

## POST /api/employees — admin only

Creates the `employees` row and its linked `user` (login) row together,
in a single transaction.

### Required fields
`first_name`, `email`, `user_name`, `password`

### All accepted fields
```json
{
  "first_name": "Riyaben",
  "last_name": "Patel",
  "email": "riyaben@example.com",
  "user_name": "riyaben",
  "password": "Employee@123",
  "role": "emp",
  "user_type": "user",
  "photo": null,
  "father_name": "Rameshbhai Patel",
  "company": "GreenCubes",
  "application_date": "2026-01-10",
  "employee_id": "EMP-021",
  "department_id": "1",
  "designation_id": "1",
  "joining_date": "2026-01-15",
  "training_start_date": "2026-01-15",
  "training_end_date": "2026-02-14",
  "training_tenure": "1",
  "official_job_start_date": "2026-02-15",
  "official_job_end_date": null,
  "official_job_tenure": null,
  "gender": "female",
  "emp_status": "on",
  "dob": "1998-04-12",
  "phone": "9998887776",
  "local_address": "Ahmedabad, Gujarat",
  "permanent_address": "Ahmedabad, Gujarat",
  "gmail": "riyaben@example.com",
  "personal_gmail": "riyaben.personal@gmail.com",
  "work_gmail_password": "",
  "work_slack_account": "",
  "work_slack_password": "",
  "skype": "",
  "have_vehical": "yes",
  "vehicle_no": "GJ01AB1234",
  "tranportation_comment": "",
  "family_father_name": "Rameshbhai Patel",
  "family_father_occupation": "Business",
  "family_mother_name": "Sitaben Patel",
  "family_mothr_occupation": "Housewife",
  "family_sibiling": "1 brother",
  "married": "no",
  "family_spous_name": "",
  "t_shirt_size": "M",
  "account_holder_name": "Riyaben Patel",
  "account_no": "123456789012",
  "bank_name": "Bank of India",
  "branch_name": "Maninagar",
  "ifsc_code": "BKID0001234",
  "emergency_person_name": "Rameshbhai Patel",
  "emergency_person_phone_no": "9998887775",
  "resume": null,
  "offer_letter": null,
  "appointment_letter": "",
  "confidential_letter": "",
  "joining_letter": null,
  "experience_letter": "",
  "contract_and_aggrement": null,
  "id_proof": null,
  "letters": null,
  "certificate": null,
  "misc": null
}
```
Fields you leave out are simply not sent to the DB (they fall back to the
column defaults / NULL). Only whitelisted `employees` columns are accepted
— unknown keys in the body are silently ignored.

### Success response — `201`
```json
{
  "message": "Employee created successfully",
  "employee": {
    "id": 12,
    "unique_code": "aB3xQ9kLmZp1s7T",
    "first_name": "Riyaben",
    "...": "...rest of the employees fields you sent"
  }
}
```

### Errors
| Status | Reason |
|---|---|
| 400 | Missing first_name / email / user_name / password |
| 409 | Email or user_name already exists |
| 500 | Server/DB error |

---

## GET /api/employees — admin only

Returns every employee, left-joined with their login row.

```json
[
  {
    "id": 12,
    "unique_code": "aB3xQ9kLmZp1s7T",
    "first_name": "Riyaben",
    "last_name": "Patel",
    "...": "...all other employees columns",
    "login_role": "emp",
    "user_type": "user",
    "status": "on"
  }
]
```
(Password is never included in this response.)

---

## GET /api/employees/me

Logged-in employee's own record (same shape as one item from `GET /`).
Returns `400` if called by an admin account (admins aren't linked to an
employee row).

---

## PUT /api/employees/:id — admin only

`:id` is the `employees.id` (not `unique_code`). Requires `first_name` in
the body; any other whitelisted `employees` field is optional and only
updates what you send.

If you send `first_name`, `last_name`, `email`, `user_name`, `role`, or
`photo`, those are also mirrored onto the linked `user` row automatically,
so login credentials stay in sync with the HR profile.

```json
{
  "first_name": "Riyaben",
  "last_name": "Patel",
  "phone": "9998887770",
  "designation_id": "2"
}
```

### Errors
| Status | Reason |
|---|---|
| 400 | Missing first_name |
| 404 | No employee with that id |
| 409 | Email or user_name already in use by someone else |
| 500 | Server/DB error |

---

## DELETE /api/employees/:id — admin only

Deletes the `employees` row **and** its linked `user` row in one
transaction. Returns `404` if no employee has that id.

```json
{ "message": "Employee deleted successfully" }
```
