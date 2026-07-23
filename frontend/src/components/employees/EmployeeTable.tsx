"use client";

import {
    Eye,
    SquarePen,
    Trash2,
} from "lucide-react";

import type { Employee } from "@/types/employee";

import "@/styles/employee-table.css";
import Link from "next/link";

type Props = {
    employees: Employee[];
    loading: boolean;
    onDelete: (employee: Employee) => void;
};

export default function EmployeeTable({
    employees,
    loading,
    onDelete,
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
                        <th>Joining Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                        <th>Active</th>
                    </tr>
                </thead>

                <tbody>

                    {employees.map((employee) => (

                        <tr key={employee.id}>

                            <td className="fullname">
                                {[employee.first_name, employee.last_name]
                                    .filter(Boolean)
                                    .join(" ")}
                            </td>

                            <td>{employee.email}</td>

                            <td>{employee.user_name}</td>

                            

                            <td>
                                {new Date(employee.joining_date).toLocaleDateString(
                                    "en-IN",
                                    {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                    }
                                )}
                            </td>

                            <td>

                                <span
                                    className={`status ${employee.status === "on"
                                        ? "active"
                                        : "inactive"
                                        }`}
                                >
                                    {employee.status === "on"
                                        ? "Active"
                                        : "Inactive"}
                                </span>

                            </td>

                            <td>

                                <div className="table-actions">

                                    <Link href={`/employees/view/${employee.unique_code}`}>
                                        <button
                                            type="button"
                                            className="view-btn"
                                        >
                                            <Eye size={18} />
                                        </button>
                                    </Link>
                                    <Link
                                        href={`/employees/edit/${employee.unique_code}`}
                                    >
                                        <button
                                            type="button"
                                            className="edit-btn"
                                        >
                                            <SquarePen size={18} />
                                        </button>
                                    </Link>

                                    <button
                                        type="button"
                                        className="delete-btn"
                                        onClick={() => onDelete(employee)}
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                </div>

                            </td>
                            <td>
                                <label className="status-toggle">
                                    <input
                                        type="checkbox"
                                        checked={employee.status === "on"}
                                        onChange={() => {
                                            // Backend API baad me
                                        }}
                                    />

                                    <span className="toggle-slider"></span>
                                </label>
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}