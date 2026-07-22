"use client";

import { Search, RotateCcw } from "lucide-react";

import "@/styles/employee-filter.css";

type Props = {
    search: string;
    setSearch: React.Dispatch<React.SetStateAction<string>>;

    role: string;
    setRole: React.Dispatch<React.SetStateAction<string>>;

    status: string;
    setStatus: React.Dispatch<React.SetStateAction<string>>;
};

export default function EmployeeFilters({
    search,
    setSearch,
    role,
    setRole,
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

            <select disabled>
                <option>Departments (Coming Soon)</option>
            </select>

            <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
            >
                <option value="">All Roles</option>
                <option value="CEO">CEO</option>
                <option value="emp">Employee</option>
                <option value="Manager">Manager</option>
            </select>

            <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
            >
                <option value="">All Status</option>
                <option value="on">Active</option>
                <option value="off">Inactive</option>
            </select>

            <button
                type="button"
                className="reset-filter-btn"
                onClick={() => {
                    setSearch("");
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