import { api } from "./api";
import { setToken, setUser } from "./storage";

type LoginRequest = {
  email?: string;
  username?: string;
  password: string;
};

type User = {
  id: number;
  email: string;
  username: string;
  role: "admin" | "employee";
  employee_id: number | null;
};

type LoginResponse = {
  token: string;
  user: User;
};

export async function login(
  credentials: LoginRequest
): Promise<LoginResponse> {
  const response = await api<LoginResponse>("/auth/login", {
  method: "POST",
  auth: false,
  body: JSON.stringify(credentials),
});

  setToken(response.token);
  setUser(response.user);

  return response;
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  window.location.href = "/login";
}