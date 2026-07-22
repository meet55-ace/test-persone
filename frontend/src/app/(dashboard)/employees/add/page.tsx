"use client";

import PageHeader from "@/components/common/PageHeader";
import AddEmployeeLayout from "@/components/employees/add/AddEmployeeLayout";


export default function AddEmployeePage() {
    return (
        <main className="employee-page">

            <div className="container-custom">

                <PageHeader
                    breadcrumb="Dashboard / Add Employee"
                    title="Add New Employee"
                    subtitle="Create a complete record for a new team member."
                />

                <AddEmployeeLayout />

            </div>

        </main>
    );
}