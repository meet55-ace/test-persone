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
        setEmployees(response);
      } finally {
        setLoading(false);
      }
    }

    fetchEmployees();
  }, []);

  return {
    employees,
    loading,
  };
}