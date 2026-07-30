"use client";

import { useEffect, useState } from "react";

import { getTask } from "@/lib/task";

import type { Task } from "@/types/task";

export default function useTask(uniqueCode: string) {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(Boolean(uniqueCode));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uniqueCode) {
      return;
    }

    let cancelled = false;

    async function fetchTask() {
      try {
        setLoading(true);
        setError(null);

        const response = await getTask(uniqueCode);

        if (!cancelled) {
          setTask(response);
        }
      } catch (err) {
        console.error("Failed to fetch task:", err);

        if (!cancelled) {
          setTask(null);
          setError(
            err instanceof Error ? err.message : "Failed to load task.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchTask();

    return () => {
      cancelled = true;
    };
  }, [uniqueCode]);

  return {
    task,
    setTask,
    loading,
    error,
  };
}