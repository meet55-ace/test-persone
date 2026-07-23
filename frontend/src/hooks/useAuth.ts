"use client";

import { useEffect, useState } from "react";

import { getToken, getUser } from "@/lib/storage";

import type { User } from "@/types/user";

export default function useAuth() {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setUser(getUser() as User | null);
        setToken(getToken());

        setLoading(false);
    }, []);

    return {
        user,
        token,
        loading,

        isAuthenticated: !!token,

        isAdmin: user?.user_type === "admin",
        isEmployee: user?.user_type === "user",

        role: user?.role,
        userType: user?.user_type,

        fullName: user
            ? `${user.first_name} ${user.last_name}`
            : "",
    };
}