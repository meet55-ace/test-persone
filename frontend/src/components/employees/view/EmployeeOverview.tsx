"use client";

import type { Employee, Department, Designation } from "@/types/employee";

type Props = {
  employee: Employee;
  departments: Department[];
  designations: Designation[];
};

export default function EmployeeOverview({
  employee,
  departments,
  designations,
}: Props) {
  const empRecord = employee as Record<string, unknown>;

  const department = departments.find(
    (dept) => dept.unique_code === empRecord.department_id,
  );

  const designation = designations.find(
    (desg) => desg.unique_code === empRecord.designation_id,
  );

  return (
    <div className="employee-overview-card">
      <div className="overview-header">
        <h2>Employee Overview</h2>

        <p>Personal and professional information.</p>
      </div>

      <div className="overview-grid">
        <div className="overview-item">
          <label>Full Name</label>

          <p>
            {employee.first_name} {employee.last_name}
          </p>
        </div>

        <div className="overview-item">
          <label>Email</label>

          <p>{employee.email || "-"}</p>
        </div>

        <div className="overview-item">
          <label>Username</label>

          <p>{employee.user_name}</p>
        </div>

        <div className="overview-item">
          <label>Phone</label>

          <p>{String(empRecord.phone || "-")}</p>
        </div>

        <div className="overview-item">
          <label>Gender</label>

          <p>{String(empRecord.gender || "-")}</p>
        </div>

        <div className="overview-item">
          <label>Date of Birth</label>

          <p>{String(empRecord.dob || "-")}</p>
        </div>

        <div className="overview-item">
          <label>Role</label>

          <p>{employee.role}</p>
        </div>

        <div className="overview-item">
          <label>Department</label>

          <p>{department?.department_name ?? "-"}</p>
        </div>

        <div className="overview-item">
          <label>Designation</label>

          <p>{designation?.designation_name ?? "-"}</p>
        </div>

        <div className="overview-item">
          <label>Company</label>

          <p>{String(empRecord.company || "-")}</p>
        </div>

        <div className="overview-item">
          <label>Joining Date</label>

          <p>{String(empRecord.joining_date || "-")}</p>
        </div>

        <div className="overview-item overview-address">
          <label>Address</label>

          <p>{String(empRecord.local_address || "-")}</p>
        </div>
      </div>
    </div>
  );
}
