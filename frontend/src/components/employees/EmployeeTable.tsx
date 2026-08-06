"use client";

import {
    SquarePen,
    Trash2,
} from "lucide-react";

import type { Employee } from "@/types/employee";

import "@/styles/employee-table.css";

type Props = {
    employees: Employee[];
    loading: boolean;
    onEdit?: (employee: Employee) => void;
    onDelete: (employee: Employee) => void;
    onStatusToggle: (employee: Employee) => void;
};

export default function EmployeeTable({
    employees,
    loading,
    onEdit,
    onDelete,
    onStatusToggle,
}: Props) {

    if (loading) {
        return (
            <div className="employee-table-wrapper">
                <p className="table-message">
                    Loading employees...
                </p>
            </div>
        );
    }

    if (employees.length === 0) {
        return (
            <div className="employee-table-wrapper">
                <p className="table-message">
                    No employees found.
                </p>
            </div>
        );
    }

    return (
        <div className="employee-table-wrapper">

            <table className="employee-table">

                <thead>
                    <tr>
                        <th>Full Name</th>
                        <th>Email</th>
                        <th>Username</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Active</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {employees.map((employee) => {
                        const isPm = employee.role === "pm" || employee.role === "Project Manager";
                        const statusVal = employee.status || employee.emp_status || "on";
                        return (
                            <tr key={employee.id || employee.unique_code}>

                                <td className="fullname">
                                    {[employee.first_name, employee.last_name]
                                        .filter(Boolean)
                                        .join(" ") || employee.user_name}
                                </td>

                                <td>{employee.email}</td>

                                <td>{employee.user_name}</td>

                                <td>
                                    <span className={`role-badge ${isPm ? "pm-badge" : "emp-badge"}`}>
                                        {isPm ? "Project Manager" : "Employee"}
                                    </span>
                                </td>

                                <td>
                                    <span
                                        className={`status ${statusVal === "on"
                                            ? "active"
                                            : "inactive"
                                            }`}
                                    >
                                        {statusVal === "on"
                                            ? "Active"
                                            : "Inactive"}
                                    </span>
                                </td>

                                <td>
                                    <label className="status-toggle">
                                        <input
                                            type="checkbox"
                                            checked={statusVal === "on"}
                                            onChange={() => onStatusToggle(employee)}
                                        />

                                        <span className="toggle-slider"></span>
                                    </label>
                                </td>

                                <td>
                                    <div className="table-actions">
                                        {onEdit && (
                                            <button
                                                type="button"
                                                className="edit-btn"
                                                onClick={() => onEdit(employee)}
                                                title="Edit Employee"
                                            >
                                                <SquarePen size={18} />
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            className="delete-btn"
                                            onClick={() => onDelete(employee)}
                                            title="Delete Employee"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>

                            </tr>
                        );
                    })}

                </tbody>

            </table>

        </div>
    );
}