"use client";

import type {
    Department,
    Designation,
    Employee,
} from "@/types/employee";

type Props = {
    employee: Employee;
    departments: Department[];
    designations: Designation[];
};

export default function EmployeeProfessionalCard({
    employee,
    departments,
    designations,
}: Props) {
    const empRecord = employee as Record<string, unknown>;

    const department =
        departments.find(
            (item) =>
                item.unique_code ===
                empRecord.department_id
        );

    const designation =
        designations.find(
            (item) =>
                item.unique_code ===
                empRecord.designation_id
        );

    return (
        <div className="employee-info-card">

            <h3>Professional Information</h3>

            <div className="info-grid">

                <div className="info-item">
                    <label>Company</label>

                    <p>
                        {String(empRecord.company || "-")}
                    </p>
                </div>

                <div className="info-item">
                    <label>Department</label>

                    <p>
                        {department?.department_name ||
                            "-"}
                    </p>
                </div>

                <div className="info-item">
                    <label>Designation</label>

                    <p>
                        {designation?.designation_name ||
                            "-"}
                    </p>
                </div>

                <div className="info-item">
                    <label>Role</label>

                    <p>{employee.role}</p>
                </div>

                <div className="info-item">
                    <label>Status</label>

                    <p>
                        {employee.status === "on"
                            ? "Active"
                            : "Inactive"}
                    </p>
                </div>

                <div className="info-item">
                    <label>Joining Date</label>

                    <p>
                        {String(empRecord.joining_date || "-")}
                    </p>
                </div>

            </div>

        </div>
    );
}