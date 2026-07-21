"use client";

import { useEffect, useState } from "react";
import { getToken, getUser } from "@/lib/storage";

type User = {
  id: number;
  email: string;
  username: string;
  role: "admin" | "employee";
  employee_id: number | null;
};

export default function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = getUser();
    const storedToken = getToken();

    setUser(storedUser);
    setToken(storedToken);

    setLoading(false);
  }, []);

  return {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    isAdmin: user?.role === "admin",
    isEmployee: user?.role === "employee",
  };
}