import { api } from "./api";
import type { Employee } from "@/types/employee";

export async function getEmployees(): Promise<Employee[]> {
  return await api<Employee[]>("/employees");
}