"use client";

import useAuth from "@/hooks/useAuth";
import { logout } from "@/lib/auth";

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  const hour = new Date().getHours();

  let greeting = "Good Evening";

  if (hour < 12) {
    greeting = "Good Morning";
  } else if (hour < 17) {
    greeting = "Good Afternoon";
  }

  return (
    <main className="p-8">
      <h1 className="text-4xl font-bold">
        {greeting}, {user.username}
      </h1>

      <p className="mt-2 text-gray-500">
        Role: {user.role}
      </p>

      <button
        type="button"
        onClick={logout}
        className="mt-6 rounded-lg bg-red-600 px-5 py-2.5 text-white hover:bg-red-700"
      >
        Logout
      </button>
    </main>
  );
}