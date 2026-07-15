export type UserRole = "SUPERADMIN" | "EMPLOYEE";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}