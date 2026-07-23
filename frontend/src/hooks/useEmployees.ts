"use client";

import { useEffect, useState } from "react";

import { getEmployees } from "@/lib/employee";

import type { Employee } from "@/types/employee";

export default function useEmployees() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchEmployees() {
            try {
                const response = await getEmployees();

                console.log("Employees API:", response);

                setEmployees(
                    Array.isArray(response) ? response : []
                );
            } catch (error) {
                console.error(error);
                setEmployees([]);
            } finally {
                setLoading(false);
            }
        }

        fetchEmployees();
    }, []);

    return {
        employees,
        loading,
        setEmployees,
    };
}