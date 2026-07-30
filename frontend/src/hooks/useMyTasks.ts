"use client";

import { useEffect, useState } from "react";

import { getMyTasks } from "@/lib/task";

import type { Task } from "@/types/task";

export default function useMyTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMyTasks() {
      try {
        const response = await getMyTasks();

        setTasks(Array.isArray(response) ? response : []);
      } catch (error) {
        console.error("Failed to fetch my tasks:", error);

        setTasks([]);
      } finally {
        setLoading(false);
      }
    }

    fetchMyTasks();
  }, []);

  return { tasks, loading };
}
