"use client";

import { useEffect, useState } from "react";

import { getDesignations } from "@/lib/department";

import type { Designation } from "@/types/department";

export default function useDesignations(
    departmentId: string
) {
    const [designations, setDesignations] = useState<
        Designation[]
    >([]);

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!departmentId) {
            setDesignations([]);
            return;
        }

        async function fetchDesignations() {
            try {
                setLoading(true);

                const data = await getDesignations(
                    departmentId
                );

                setDesignations(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }

        fetchDesignations();
    }, [departmentId]);

    return {
        designations,
        loading,
    };
}