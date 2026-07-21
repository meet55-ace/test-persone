"use client";

import { useState } from "react";
import { getToken, getUser } from "@/lib/storage";
import { logout } from "@/lib/auth";
import { User } from "@/types/auth";

export function useAuth() {
  const [token] = useState<string | null>(() => getToken());
  const [user] = useState<User | null>(() => getUser());
  const [loading] = useState(false);

  // check
  return {
    user,
    token,
    loading,
    logout,
    isAuthenticated: !!token,
    isAdmin: user?.role === "admin",
    isEmployee: user?.role === "employee",
  };
}