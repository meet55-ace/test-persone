"use client";

import { useEffect, useState } from "react";
import { getToken, getUser } from "@/lib/storage";
import { logout } from "@/lib/auth";
import { User } from "@/types/auth";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = getToken();
    const storedUser = getUser();

    setToken(storedToken);
    setUser(storedUser);
    setLoading(false);
  }, []);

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