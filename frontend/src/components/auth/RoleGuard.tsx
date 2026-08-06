"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import useAuth from "@/hooks/useAuth";

type Props = {
  children: React.ReactNode;
  allowedRoles: ("admin" | "user" | "client")[];
};

export default function RoleGuard({ children, allowedRoles }: Props) {
  const router = useRouter();

  const { user, loading, userType } = useAuth();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    if (userType && !allowedRoles.includes(userType)) {
      router.replace("/dashboard");
    }
  }, [loading, user, userType, allowedRoles, router]);

  if (loading) {
    return <div className="container-custom">Loading...</div>;
  }

  if (!user || (userType && !allowedRoles.includes(userType))) {
    return null;
  }

  return <>{children}</>;
}
