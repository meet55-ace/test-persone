"use client";

import { useEffect, useState } from "react";

import { getEmployees } from "@/lib/employee";

import type { Employee } from "@/types/employee";

import { getUser } from "@/lib/storage";

export default function useEmployees() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = getUser();
        const isAdmin = user?.user_type === "admin";
        if (!isAdmin) {
            setEmployees([]);
            setLoading(false);
            return;
        }

        async function fetchEmployees() {
            try {
                const response = await getEmployees();

                console.log("Employees API:", response);

                setEmployees(
                    Array.isArray(response)
                        ? response.filter(
                            (employee) => employee.role !== 'admin' && employee.role !== 'superadmin'
                        )
                        : []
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