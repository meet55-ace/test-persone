import { api } from "./api";
import { LoginPayload, LoginResponse } from "@/types/auth";
import {
  setToken,
  setUser,
  clearStorage,
} from "./storage";

// interface LoginData {
//   email: string;
//   password: string;
// }

export async function login(
  data: LoginPayload
): Promise<LoginResponse> {

  const response = await api("/auth/login", {
    method: "POST",
    auth: false,
    body: JSON.stringify(data),
  });

  setToken(response.token);
  setUser(response.user);

  return response;
}

export function logout() {
  clearStorage();

  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}