"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

export default function EditTaskPage() {
  const router = useRouter();
  const params = useParams<{ uniqueCode: string }>();

  useEffect(() => {
    if (typeof window !== "undefined" && params.uniqueCode) {
      router.replace(`/tasks?edit=${params.uniqueCode}`);
    }
  }, [router, params.uniqueCode]);

  return (
    <main className="task-page">
      <div className="container-custom">
        <div className="task-empty">Redirecting to tasks dashboard...</div>
      </div>
    </main>
  );
}
