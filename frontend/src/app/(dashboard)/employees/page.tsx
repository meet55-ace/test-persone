"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import PageHeader from "@/components/common/PageHeader";
import EmployeeFilters from "@/components/employees/EmployeeFilters";
import EmployeeTable from "@/components/employees/EmployeeTable";
import DeleteEmployeeModal from "@/components/employees/DeleteEmployeeModal";
import EmployeeDrawer from "@/components/employees/EmployeeDrawer";

import useEmployees from "@/hooks/useEmployees";
import useDepartments from "@/hooks/useDepartments";
import useAuth from "@/hooks/useAuth";
import updateEmployeeStatus, { deleteEmployee, deactivateEmployee } from "@/lib/employee";
import { api } from "@/lib/api";

import type { Employee } from "@/types/employee";

import "@/styles/employee-page.css";

export default function EmployeesPage() {
    const { employees, setEmployees, loading } = useEmployees();
    const { departments } = useDepartments();
    const { user } = useAuth();
    const isAdmin = user?.user_type === "admin";

    const [search, setSearch] = useState("");
    const [department, setDepartment] = useState("");
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("");

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create");
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

    const roles = useMemo(() => {
        return [
            ...new Set(
                employees.map(
                    (employee) => employee.role
                ).filter(Boolean)
            ),
        ];
    }, [employees]);

    const refetchEmployees = async () => {
        try {
            const data = await api<Employee[]>("/employees");
            setEmployees(data);
        } catch (err) {
            console.error("Failed to refetch employees:", err);
        }
    };

    const handleStatusToggle = async (employee: Employee) => {
        const currentStatus = employee.status || employee.emp_status || "on";
        const newStatus = currentStatus === "on" ? "off" : "on";

        try {
            await updateEmployeeStatus(employee.unique_code, newStatus);
            setEmployees((prev) =>
                prev.map((item) =>
                    item.unique_code === employee.unique_code
                        ? { ...item, status: newStatus, emp_status: newStatus }
                        : item
                )
            );
            toast.success("Status updated.");
        } catch (error) {
            console.error(error);
            toast.error("Failed to update status.");
        }
    };

    const filteredEmployees = useMemo(() => {
        return employees.filter((employee) => {
            const value = search.toLowerCase().trim();
            const firstName = employee.first_name || "";
            const lastName = employee.last_name || "";
            const email = employee.email || "";
            const username = employee.user_name || "";

            const matchesSearch =
                firstName.toLowerCase().includes(value) ||
                lastName.toLowerCase().includes(value) ||
                `${firstName} ${lastName}`.toLowerCase().includes(value) ||
                email.toLowerCase().includes(value) ||
                username.toLowerCase().includes(value);

            const matchesRole = role === "" || employee.role === role;
            const empStatus = employee.status || employee.emp_status || "on";
            const matchesStatus = status === "" || empStatus === status;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [employees, search, role, status]);

    const handleAddClick = () => {
        setEditingEmployee(null);
        setDrawerMode("create");
        setDrawerOpen(true);
    };

    const handleEditClick = (employee: Employee) => {
        setEditingEmployee(employee);
        setDrawerMode("edit");
        setDrawerOpen(true);
    };

    const handleDeleteClick = (employee: Employee) => {
        setSelectedEmployee(employee);
        setDeleteOpen(true);
    };

    const handleDelete = async (uniqueCode: string, permanent: boolean) => {
        try {
            if (permanent) {
                await deleteEmployee(uniqueCode);
                toast.success("Employee deleted permanently.");
            } else {
                await deactivateEmployee(uniqueCode);
                toast.success("Employee deactivated successfully.");
            }
            setDeleteOpen(false);
            setSelectedEmployee(null);
            refetchEmployees();
        } catch (error) {
            console.error(error);
            toast.error(error instanceof Error ? error.message : "Something went wrong.");
        }
    };

    return (
        <>
            <main className="employee-page">
                <div className="container-custom">
                    <PageHeader
                        breadcrumb="Employees"
                        title="Employees"
                        subtitle="Manage team members, roles, and access credentials."
                        buttonText="Add Employee"
                        onButtonClick={handleAddClick}
                        showButton={isAdmin}
                    />

                    <div className="employee-content">
                        <EmployeeFilters
                            search={search}
                            setSearch={setSearch}
                            department={department}
                            setDepartment={setDepartment}
                            departments={departments}
                            role={role}
                            setRole={setRole}
                            roles={roles}
                            status={status}
                            setStatus={setStatus}
                        />

                        <EmployeeTable
                            employees={filteredEmployees}
                            loading={loading}
                            onEdit={isAdmin ? handleEditClick : undefined}
                            onDelete={handleDeleteClick}
                            onStatusToggle={handleStatusToggle}
                        />
                    </div>
                </div>
            </main>

            <EmployeeDrawer
                open={drawerOpen}
                mode={drawerMode}
                employee={editingEmployee}
                onClose={() => setDrawerOpen(false)}
                onSaved={refetchEmployees}
            />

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