"use client";

import { useParams } from "next/navigation";

import PageHeader from "@/components/common/PageHeader";


import useEmployee from "@/hooks/useEmployee";
import useDepartments from "@/hooks/useDepartments";
import useDesignations from "@/hooks/useDesignations";

import "@/styles/employee-view.css";
import EmployeeProfile from "@/components/employees/view/EmployeeProfile";

export default function ViewEmployeePage() {
    const params = useParams();

    const { employee, loading } = useEmployee(
        params.id as string
    );

    const { departments } = useDepartments();

    const { designations } = useDesignations(
        employee?.department_id || ""
    );

    if (loading) {
        return (
            <div className="container-custom">
                Loading...
            </div>
        );
    }

    if (!employee) {
        return (
            <div className="container-custom">
                Employee not found.
            </div>
        );
    }

    return (
        <main className="employee-view-page">
            <div className="container-custom">

                <PageHeader
                    breadcrumb="Employees / View"
                    title="Employee Details"
                    subtitle="View employee information."
                />

                <EmployeeProfile
                    employee={employee}
                    departments={departments}
                    designations={designations}
                />

            </div>
        </main>
    );
}