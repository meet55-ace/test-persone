"use client";

import type { Employee } from "@/types/employee";

type Props = {
    employee: Employee;
};

export default function EmployeeInfoCard({
    employee,
}: Props) {
    return (
        <div className="employee-info-card">

            <h3>Personal Information</h3>

            <div className="info-grid">

                <div className="info-item">
                    <label>First Name</label>
                    <p>{employee.first_name}</p>
                </div>

                <div className="info-item">
                    <label>Last Name</label>
                    <p>{employee.last_name}</p>
                </div>

                <div className="info-item">
                    <label>Email</label>
                    <p>{employee.email || "-"}</p>
                </div>

                <div className="info-item">
                    <label>Username</label>
                    <p>{employee.user_name || "-"}</p>
                </div>

                <div className="info-item">
                    <label>Phone</label>
                    <p>{String((employee as Record<string, unknown>).phone || "-")}</p>
                </div>

                <div className="info-item">
                    <label>Gender</label>
                    <p>{String((employee as Record<string, unknown>).gender || "-")}</p>
                </div>

                <div className="info-item">
                    <label>Date of Birth</label>
                    <p>{String((employee as Record<string, unknown>).dob || "-")}</p>
                </div>

                <div className="info-item full-width">
                    <label>Address</label>
                    <p>{String((employee as Record<string, unknown>).local_address || "-")}</p>
                </div>

            </div>

        </div>
    );
}