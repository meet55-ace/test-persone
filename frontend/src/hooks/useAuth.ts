"use client";

import { getToken, getUser } from "@/lib/storage";

type User = {
  id: number;
  email: string;
  username: string;
  role: "admin" | "employee";
  employee_id: number | null;
};

export default function useAuth() {
  const token = getToken();
  const user = getUser();

  return {
    user: user as User | null,
    token,
    loading: false,
    isAuthenticated: !!token,
    isAdmin: user?.role === "admin",
    isEmployee: user?.role === "employee",
  };
}