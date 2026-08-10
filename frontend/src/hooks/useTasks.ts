"use client";

import { useEffect, useState } from "react";

import { getAllTasks } from "@/lib/task";

import type {
  Task,
  TaskStatus,
  TaskFiltersState,
  TaskPagination,
} from "@/types/task";

const defaultFilters: TaskFiltersState = {
  status: "open",
  priority: "",
  project_unique_code: "",
  search: "",
  page: 1,
  limit: 30,
};

export default function useTasks(projectCode?: string, initialStatus?: TaskStatus | "all") {
  const [filters, setFilters] =
    useState<TaskFiltersState>({
      ...defaultFilters,
      status: initialStatus ?? defaultFilters.status,
      project_unique_code: projectCode ?? "",
    });

  const [tasks, setTasks] = useState<Task[]>([]);

  const [pagination, setPagination] =
    useState<TaskPagination>({
      page: 1,
      limit: defaultFilters.limit,
      total: 0,
      total_pages: 0,
    });

  const [loading, setLoading] = useState(true);

  // Project change
  useEffect(() => {
    if (projectCode === undefined) return;

    setFilters((prev) => ({
      ...prev,
      project_unique_code: projectCode,
      page: 1,
    }));
  }, [projectCode]);

  // Fetch Tasks
  useEffect(() => {
    let cancelled = false;

    async function fetchTasks() {
      try {
        setLoading(true);

        const response = await getAllTasks(filters);

        if (cancelled) return;

        setTasks(response.data ?? []);

        setPagination(
          response.pagination ?? {
            page: 1,
            limit: filters.limit,
            total: 0,
            total_pages: 0,
          },
        );
      } catch (error) {
        console.error("Failed to fetch tasks:", error);

        if (!cancelled) {
          setTasks([]);
          setPagination({
            page: 1,
            limit: filters.limit,
            total: 0,
            total_pages: 0,
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchTasks();

    return () => {
      cancelled = true;
    };
  }, [filters]);

  const updateFilters = (
    partial: Partial<Omit<TaskFiltersState, "page">>,
  ) => {
    setFilters((prev) => ({
      ...prev,
      ...partial,
      page: 1,
    }));
  };

  const setPage = (page: number) => {
    setFilters((prev) => ({
      ...prev,
      page,
    }));
  };

  return {
    tasks,
    setTasks,
    pagination,
    loading,
    filters,
    updateFilters,
    setPage,
  };
}