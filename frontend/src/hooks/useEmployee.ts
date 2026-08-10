"use client";

import { useEffect, useState } from "react";

import { getEmployee } from "@/lib/employee";

import type { Employee } from "@/types/employee";

export default function useEmployee(uniqueCode: string) {
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // No employee code means there is nothing to fetch
        if (!uniqueCode) {
            setEmployee(null);
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function fetchEmployee() {
            setLoading(true);

            try {
                const response = await getEmployee(uniqueCode);

                // Component unmount/change hone ke baad state update mat karo
                if (cancelled) return;

                setEmployee(response);
            } catch (error) {
                if (cancelled) return;

                console.error("Failed to fetch employee:", error);
                setEmployee(null);
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchEmployee();

        return () => {
            cancelled = true;
        };
    }, [uniqueCode]);

    return {
        employee,
        loading,
    };
}