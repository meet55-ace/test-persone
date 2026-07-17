"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const { user } = useAuth();
   const router = useRouter();

   useEffect(() => {
     const token = localStorage.getItem("token");

     if (!token) {
       router.push("/login");
     }
   }, [router]);

  return (
    <div className="p-10">
      <h1 className="text-4xl font-bold">
        {user?.role === "admin" ? "Hello Super Admin" : "Hello Employee"}
      </h1>
    </div>
  );
}
