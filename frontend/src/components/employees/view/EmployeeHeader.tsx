"use client";

import Link from "next/link";
import { SquarePen } from "lucide-react";

import type { Employee } from "@/types/employee";

type Props = {
  employee: Employee;
};

export default function EmployeeHeader({ employee }: Props) {
  return (
    <div className="employee-header-card">
      <div className="employee-header-left">
        <div className="employee-avatar">
          {employee.first_name?.charAt(0)}
          {employee.last_name?.charAt(0)}
        </div>

        <div className="employee-header-info">
          <div className="employee-name-row">
            <h1 className="employee-name">
              {employee.first_name} {employee.last_name}
            </h1>

            <span
              className={`employee-status-badge ${
                employee.status === "on" ? "active" : "inactive"
              }`}
            >
              <span className="status-dot"></span>

              {employee.status === "on" ? "Active" : "Inactive"}
            </span>
          </div>

          <p className="employee-role">{employee.role}</p>

          <span className="employee-code">{employee.unique_code}</span>
        </div>
      </div>

      <Link
        href={`/employees/edit/${employee.unique_code}`}
        className="employee-edit-button"
      >
        <SquarePen size={18} />
        Edit Employee
      </Link>
    </div>
  );
}
