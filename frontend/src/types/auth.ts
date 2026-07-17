export interface User {
  id: number;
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
