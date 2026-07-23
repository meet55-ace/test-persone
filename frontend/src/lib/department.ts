import { api } from "./api";

import type {
    Department,
    Designation,
} from "@/types/department";

export function getDepartments() {
    return api<Department[]>("/departments");
}

export function getDesignations(
    departmentId: string
) {
    return api<Designation[]>(
        `/designations?department_id=${departmentId}`
    );
}