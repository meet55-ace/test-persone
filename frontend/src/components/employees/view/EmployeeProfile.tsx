"use client";

import type {
    Employee,
    Department,
    Designation,
} from "@/types/employee";

import EmployeeInfoCard from "./EmployeeInfoCard";
import EmployeeProfessionalCard from "./EmployeeProfessionalCard";

type Props = {
    employee: Employee;
    departments: Department[];
    designations: Designation[];
};

export default function EmployeeProfile({
    employee,
    departments,
    designations,
}: Props) {
    return (
        <>
            <div className="employee-profile-card">

                <div className="employee-profile-left">

                    <div className="employee-avatar">
                        {employee.first_name.charAt(0)}
                    </div>

                    <div>

                        <h2>
                            {employee.first_name}{" "}
                            {employee.last_name}
                        </h2>

                        <p>{employee.role}</p>

                        <span
                            className={
                                employee.status === "on"
                                    ? "status-active"
                                    : "status-inactive"
                            }
                        >
                            {employee.status === "on"
                                ? "Active"
                                : "Inactive"}
                        </span>

                    </div>

                </div>

                <div className="employee-profile-right">

                    <div className="profile-item">
                        <label>Email</label>

                        <p>{employee.email}</p>
                    </div>

                    <div className="profile-item">
                        <label>Username</label>

                        <p>{employee.user_name}</p>
                    </div>

                    <div className="profile-item">
                        <label>Joining Date</label>

                        <p>
                            {employee.joining_date || "-"}
                        </p>
                    </div>

                </div>

            </div>

            <div className="employee-details-grid">

                <EmployeeInfoCard
                    employee={employee}
                />

                <EmployeeProfessionalCard
                    employee={employee}
                    departments={departments}
                    designations={designations}
                />

            </div>
        </>
    );
}