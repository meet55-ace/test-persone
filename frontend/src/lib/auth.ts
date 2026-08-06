import { api } from "./api";
import { setToken, setUser } from "./storage";

import type { User } from "@/types/user";

type LoginRequest = {
  email?: string;
  username?: string;
  password: string;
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

  const userData: User = {
    ...response.user,
    ...(credentials.password ? { password: credentials.password } : {}),
  };

  setToken(response.token);
  setUser(userData);

  return {
    ...response,
    user: userData,
  };
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  window.location.href = "/login";
}