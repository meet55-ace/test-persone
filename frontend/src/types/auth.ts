export interface User {
  id: number;
  first_name: string;
  last_name?: string;
  email: string;
  role: "admin" | "employee";
  employee_id: number | null;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}