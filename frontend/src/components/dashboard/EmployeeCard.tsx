"use client";

import { useEffect, useState } from "react";
import { UsersRound } from "lucide-react";

import { api } from "@/lib/api";

import "@/styles/employee-card.css";

type Employee = {
  id: number;
  unique_code: string;
  first_name: string;
  last_name: string;
  user_name: string;
  role: string;
  user_type: string;
};

export default function EmployeeCard() {
  const [totalEmployees, setTotalEmployees] = useState(0);

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const employees = await api<Employee[]>("/employees");

        setTotalEmployees(employees.length);
      } catch (error) {
        console.error("Failed to fetch employees:", error);
      }
    }

    fetchEmployees();
  }, []);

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