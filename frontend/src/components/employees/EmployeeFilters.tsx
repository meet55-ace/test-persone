"use client";

import { Search, RotateCcw } from "lucide-react";

import type { Department } from "@/types/department";

import "@/styles/employee-filter.css";

type Props = {
    search: string;
    setSearch: React.Dispatch<React.SetStateAction<string>>;

    department: string;
    setDepartment: React.Dispatch<React.SetStateAction<string>>;
    departments: Department[];

    role: string;
    setRole: React.Dispatch<React.SetStateAction<string>>;
    roles: string[];

    status: string;
    setStatus: React.Dispatch<React.SetStateAction<string>>;
};

export default function EmployeeFilters({
    search,
    setSearch,
    department,
    setDepartment,
    departments,
    role,
    setRole,
    roles,
    status,
    setStatus,
}: Props) {
    return (
        <div className="employee-filters">

            <div className="filter-search">

                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search employee..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

            </div>

            <select
                value={department}
                onChange={(e) =>
                    setDepartment(e.target.value)
                }
            >
                <option value="">
                    All Departments
                </option>

                {departments.map((department) => (
                    <option
                        key={department.unique_code}
                        value={department.unique_code}
                    >
                        {department.department_name}
                    </option>
                ))}
            </select>

            <select
                value={role}
                onChange={(e) =>
                    setRole(e.target.value)
                }
            >
                <option value="">
                    All Roles
                </option>

                {roles.map((role) => (
                    <option
                        key={role}
                        value={role}
                    >
                        {role}
                    </option>
                ))}
            </select>

            <select
                value={status}
                onChange={(e) =>
                    setStatus(e.target.value)
                }
            >
                <option value="">
                    All Status
                </option>

                <option value="on">
                    Active
                </option>

                <option value="off">
                    Inactive
                </option>
            </select>

            <button
                type="button"
                className="reset-filter-btn"
                onClick={() => {
                    setSearch("");
                    setDepartment("");
                    setRole("");
                    setStatus("");
                }}
            >
                <RotateCcw size={17} />
                Reset
            </button>

        </div>
    );
}