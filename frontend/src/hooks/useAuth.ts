"use client";

import { useMemo } from "react";

import { getToken, getUser } from "@/lib/storage";

import type { User } from "@/types/user";

export default function useAuth() {
    const user = useMemo(
        () => getUser() as User | null,
        []
    );

    const token = useMemo(
        () => getToken(),
        []
    );

    return {
        user,
        token,
        loading: false,

        isAuthenticated: !!token,

        // Authorization
        isAdmin: user?.user_type === "admin",
        isEmployee: user?.user_type === "user",

        // Helpers
        role: user?.role,
        userType: user?.user_type,
        fullName: user
            ? `${user.first_name} ${user.last_name}`
            : "",
    };
}