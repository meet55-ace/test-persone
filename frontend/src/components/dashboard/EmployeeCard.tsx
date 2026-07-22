"use client";

import { useState } from "react";
import { UsersRound } from "lucide-react";

import "@/styles/employee-card.css";

export default function EmployeeCard() {
    const [totalEmployees] = useState(0);

    return (
        <div className="employee-card">
            <div className="employee-card-body">
                <div className="employee-card-icon">
                    <UsersRound size={34} />
                </div>

                <div className="employee-card-header">
                    <span>Total Employees</span>
                </div>

                <h3>{totalEmployees}</h3>

                <p>Employees in Organization</p>
            </div>
        </div>
    );
}