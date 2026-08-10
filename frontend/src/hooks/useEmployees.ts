"use client";

import { useEffect, useState } from "react";

import { getEmployees } from "@/lib/employee";
import type { Employee } from "@/types/employee";

import { getUser } from "@/lib/storage";

let employeesCache: Employee[] | null = null;
let employeesPromise: Promise<Employee[]> | null = null;

export default function useEmployees() {
  const user = getUser();
  const currentUserCode = user?.user_code;

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchEmployees() {
      try {
        let allEmployees: Employee[];

        if (user?.role === "client" || user?.user_type === "client") {
          setEmployees([]);
          setLoading(false);
          return;
        }

        /*
         * If employees are already cached,
         * don't make another API request.
         */
        if (employeesCache !== null) {
          allEmployees = employeesCache;
        } else {
          /*
           * If another component is already fetching employees,
           * reuse the same Promise.
           */
          if (!employeesPromise) {
            employeesPromise = getEmployees()
              .then((response) => {
                if (!Array.isArray(response)) {
                  return [];
                }

                employeesCache = response;

                return response;
              })
              .finally(() => {
                employeesPromise = null;
              });
          }

          allEmployees = await employeesPromise;
        }

        if (cancelled) {
          return;
        }

        /*
         * Filter only for this hook instance.
         *
         * Admin/superadmin accounts are hidden.
         * Currently logged-in user is also hidden.
         */
        const filteredEmployees = allEmployees.filter((employee) => {
          if (
            employee.role === "admin" ||
            employee.role === "superadmin"
          ) {
            return false;
          }

          if (
            currentUserCode &&
            employee.unique_code === currentUserCode
          ) {
            return false;
          }

          return true;
        });

        setEmployees(filteredEmployees);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to fetch employees:", error);
          setEmployees([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchEmployees();

    return () => {
      cancelled = true;
    };
  }, [currentUserCode]);

  return {
    employees,
    loading,
    setEmployees,
  };
}