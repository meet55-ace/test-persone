import { api } from "./api";

import type { Employee } from "@/types/employee";

export async function getEmployees() {
    return api<Employee[]>("/employees");
}

export async function getEmployee(uniqueCode: string) {
  const response = await api<{
    message: string;
    employee: Employee;
  }>(`/employees/${uniqueCode}`);

  return response.employee;
}
export async function updateEmployee(uniqueCode: string, body: FormData) {
  return api(`/employees/${uniqueCode}`, {
    method: "PUT",
    body,
  });
}

export async function deleteEmployee(
    uniqueCode: string
) {
    return api(
        `/employees/${uniqueCode}`,
        {
            method: "DELETE",
        }
    );
}

export async function deactivateEmployee(
    uniqueCode: string
) {
    return api(
        `/employees/${uniqueCode}/status`,
        {
            method: "PATCH",
            body: JSON.stringify({
                status: "off",
            }),
        }
    );
}
export default async function updateEmployeeStatus(
    uniqueCode: string,
    status: "on" | "off"
) {
    return api(
        `/employees/${uniqueCode}/status`,
        {
            method: "PATCH",
            body: JSON.stringify({
                status,
            }),
        }
    );
}