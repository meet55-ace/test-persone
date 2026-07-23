"use client";

import { useEffect, useState } from "react";

import { getDepartments } from "@/lib/department";

import type { Department } from "@/types/department";

export default function useDepartments() {
    const [departments, setDepartments] = useState<
        Department[]
    >([]);

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchDepartments() {
            try {
                setLoading(true);

                const data = await getDepartments();

                setDepartments(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }

        fetchDepartments();
    }, []);

    return {
        departments,
        loading,
    };
}