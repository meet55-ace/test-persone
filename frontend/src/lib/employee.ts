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

// Temporary
export async function deleteEmployee(
    uniqueCode: string,
    permanent: boolean
) {
    return api(
        `/employees/${uniqueCode}`,
        {
            method: "DELETE",
            body: JSON.stringify({
                permanent,
            }),
        }
    );
}