"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AddTaskPage() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      router.replace(`/tasks?add=true&${searchParams.toString()}`);
    }
  }, [router]);

  return (
    <main className="task-page">
      <div className="container-custom">
        <div className="task-empty">Redirecting to tasks dashboard...</div>
      </div>
      {/* conflict */}
    </main>
  );
}
