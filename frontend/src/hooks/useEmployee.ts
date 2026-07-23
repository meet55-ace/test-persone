"use client";

import { useEffect, useState } from "react";

import { getEmployee } from "@/lib/employee";

import type { Employee } from "@/types/employee";

export default function useEmployee(
    uniqueCode: string
) {
    const [employee, setEmployee] =
        useState<Employee | null>(null);

    const [loading, setLoading] =
        useState(true);

    useEffect(() => {
        if (!uniqueCode) {
            setLoading(false);
            return;
        }

        async function fetchEmployee() {
            try {
                const response =
                    await getEmployee(uniqueCode);

                setEmployee(response);
            } catch (error) {
                console.error(error);
                setEmployee(null);
            } finally {
                setLoading(false);
            }
        }

        fetchEmployee();
    }, [uniqueCode]);

    return {
        employee,
        loading,
    };
}