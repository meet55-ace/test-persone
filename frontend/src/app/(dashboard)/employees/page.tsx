"use client";

import { useMemo, useState } from "react";

import PageHeader from "@/components/common/PageHeader";
import EmployeeFilters from "@/components/employees/EmployeeFilters";
import EmployeeTable from "@/components/employees/EmployeeTable";

import useEmployees from "@/hooks/useEmployees";

import "@/styles/employee-page.css";

export default function EmployeesPage() {
    const { employees, loading } = useEmployees();

    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("");

    const filteredEmployees = useMemo(() => {
        return employees.filter((employee) => {
            const value = search.toLowerCase();

            const matchesSearch =
                employee.first_name.toLowerCase().includes(value) ||
                employee.last_name.toLowerCase().includes(value) ||
                employee.email.toLowerCase().includes(value) ||
                employee.user_name.toLowerCase().includes(value);

            const matchesRole =
                role === "" || employee.role === role;

            const matchesStatus =
                status === "" || employee.status === status;

            return (
                matchesSearch &&
                matchesRole &&
                matchesStatus
            );
        });
    }, [employees, search, role, status]);

    return (
        <main className="employee-page">
            <div className="container-custom">

                <PageHeader
                    breadcrumb="Employees"
                    title="View Employees"
                    subtitle="Manage all employees from one place."
                    buttonText="Add Employee"
                    buttonLink="/employees/add"
                    showButton
                />

                <div className="employee-content">

                    <EmployeeFilters
                        search={search}
                        setSearch={setSearch}
                        role={role}
                        setRole={setRole}
                        status={status}
                        setStatus={setStatus}
                    />

                    <EmployeeTable
                        employees={filteredEmployees}
                        loading={loading}
                    />

                </div>

            </div>
        </main>
    );
}