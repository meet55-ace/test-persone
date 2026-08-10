"use client";

import { useEffect, useState } from "react";

import { getEmployees } from "@/lib/employee";
import type { Employee } from "@/types/employee";

import { getUser } from "@/lib/storage";

export default function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const user = getUser();

        if (user?.role === "client" || user?.user_type === "client") {
          setEmployees([]);
          setLoading(false);
          return;
        }

        const response = await getEmployees();

        if (!Array.isArray(response)) {
          setEmployees([]);
          return;
        }

        const currentUserCode = user?.user_code;

        const filtered = response.filter((employee) => {
          // Hide admin accounts
          if (employee.role === "admin" || employee.role === "superadmin") {
            return false;
          }

          // Hide currently logged in user (PM)
          if (currentUserCode && employee.unique_code === currentUserCode) {
            return false;
          }

          return true;
        });

        setEmployees(filtered);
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
