"use client";

import { getUser, getToken } from "@/store/auth-store";

export function useAuth() {
  const user = getUser();
  const token = getToken();

  return {
    user,
    token,
    isAuthenticated: !!token,
    isAdmin: user?.role === "admin",
    isEmployee: user?.role === "employee",
  };
}
