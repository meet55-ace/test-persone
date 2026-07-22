"use client";

import {
    Eye,
    SquarePen,
    Trash2,
} from "lucide-react";

import type { Employee } from "@/types/employee";

import "@/styles/employee-table.css";

type Props = {
    employees: Employee[];
    loading: boolean;
};

export default function EmployeeTable({
    employees,
    loading,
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
                        <th>First Name</th>
                        <th>Last Name</th>
                        <th>Email</th>
                        <th>Username</th>
                        <th>Password</th>
                        <th>Joining Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {employees.map((employee) => (

                        <tr key={employee.id}>

                            <td>{employee.first_name}</td>

                            <td>{employee.last_name}</td>

                            <td>{employee.email}</td>

                            <td>{employee.user_name}</td>

                            <td>********</td>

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

                                    <button
                                        type="button"
                                        className="view-btn"
                                    >
                                        <Eye size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        className="edit-btn"
                                    >
                                        <SquarePen size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        className="delete-btn"
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                </div>

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}