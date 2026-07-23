import { api } from "./api";

import type { Employee } from "@/types/employee";

export async function getEmployees() {
    return api<Employee[]>("/employees");
}

export async function getEmployee(
    uniqueCode: string
) {
    return api<Employee>(
        `/employees/${uniqueCode}`
    );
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