"use client";

import { getToken, getUser } from "@/lib/storage";

import type { User } from "@/types/user";

export default function useAuth() {
    const user = getUser() as User | null;
    const token = getToken();
    const loading = false;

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