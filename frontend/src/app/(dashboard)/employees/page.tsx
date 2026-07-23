"use client";

import { useMemo, useState } from "react";

import PageHeader from "@/components/common/PageHeader";
import EmployeeFilters from "@/components/employees/EmployeeFilters";
import EmployeeTable from "@/components/employees/EmployeeTable";
import DeleteEmployeeModal from "@/components/employees/DeleteEmployeeModal";

import useEmployees from "@/hooks/useEmployees";
import useDepartments from "@/hooks/useDepartments";

import type { Employee } from "@/types/employee";

import "@/styles/employee-page.css";
import toast from "react-hot-toast";
import { deleteEmployee } from "@/lib/employee";

export default function EmployeesPage() {
    const { employees, loading } = useEmployees();
    const { departments } = useDepartments();

    const [search, setSearch] = useState("");
    const [department, setDepartment] = useState("");
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("");

    const [deleteOpen, setDeleteOpen] = useState(false);

    const [selectedEmployee, setSelectedEmployee] =
        useState<Employee | null>(null);

    const roles = useMemo(() => {
        return [
            ...new Set(
                employees.map(
                    (employee) => employee.role
                )
            ),
        ];
    }, [employees]);

    const filteredEmployees = useMemo(() => {
        return employees.filter((employee) => {
            const value =
                search.toLowerCase();

            const matchesSearch =
                employee.first_name
                    .toLowerCase()
                    .includes(value) ||
                employee.last_name
                    .toLowerCase()
                    .includes(value) ||
                employee.email
                    .toLowerCase()
                    .includes(value) ||
                employee.user_name
                    .toLowerCase()
                    .includes(value);

            const matchesDepartment =
                department === "" ||
                employee.department_id ===
                    department;

            const matchesRole =
                role === "" ||
                employee.role === role;

            const matchesStatus =
                status === "" ||
                employee.status === status;

            return (
                matchesSearch &&
                matchesDepartment &&
                matchesRole &&
                matchesStatus
            );
        });
    }, [
        employees,
        search,
        department,
        role,
        status,
    ]);

    const handleDeleteClick = (
        employee: Employee
    ) => {
        setSelectedEmployee(employee);
        setDeleteOpen(true);
    };

    const handleDelete = async (
    uniqueCode: string,
    permanent: boolean
) => {
    try {
        await deleteEmployee(
            uniqueCode,
            permanent
        );

        toast.success(
            permanent
                ? "Employee deleted successfully."
                : "Employee deactivated successfully."
        );

        setDeleteOpen(false);
        setSelectedEmployee(null);

        // Baad me list refresh karenge
    } catch (error) {
        toast.error(
            error instanceof Error
                ? error.message
                : "Something went wrong."
        );
    }
};

    return (
        <>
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
                            department={department}
                            setDepartment={
                                setDepartment
                            }
                            departments={
                                departments
                            }
                            role={role}
                            setRole={setRole}
                            roles={roles}
                            status={status}
                            setStatus={setStatus}
                        />

                        <EmployeeTable
                            employees={
                                filteredEmployees
                            }
                            loading={loading}
                            onDelete={
                                handleDeleteClick
                            }
                        />

                    </div>

                </div>
            </main>

            <DeleteEmployeeModal
                open={deleteOpen}
                employee={selectedEmployee}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedEmployee(null);
                }}
                onDelete={handleDelete}
            />
        </>
    );
}