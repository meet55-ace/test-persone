"use client";

import { useEffect, useState } from "react";

import { getAllTasks } from "@/lib/task";

import type {
  Task,
  TaskStatus,
  TaskFiltersState,
  TaskPagination,
} from "@/types/task";

const DEFAULT_LIMIT = 30;

export default function useTasks(
  projectCode?: string,
  initialStatus?: TaskStatus | "all",
) {
  const [filters, setFilters] = useState<TaskFiltersState>(() => ({
    status: initialStatus ?? "open",
    priority: "",
    project_unique_code: projectCode ?? "",
    search: "",
    page: 1,
    limit: DEFAULT_LIMIT,
  }));

  const [tasks, setTasks] = useState<Task[]>([]);

  const [pagination, setPagination] = useState<TaskPagination>({
    page: 1,
    limit: DEFAULT_LIMIT,
    total: 0,
    total_pages: 0,
  });

  const [loading, setLoading] = useState(true);

  /*
   * Sync project code when project changes.
   */
  useEffect(() => {
    setFilters((previous) => {
      const nextProjectCode = projectCode ?? "";

      if (previous.project_unique_code === nextProjectCode) {
        return previous;
      }

      return {
        ...previous,
        project_unique_code: nextProjectCode,
        page: 1,
      };
    });
  }, [projectCode]);

  /*
   * Sync initial status when it changes.
   */
  useEffect(() => {
    if (initialStatus === undefined) {
      return;
    }

    setFilters((previous) => {
      if (previous.status === initialStatus) {
        return previous;
      }

      return {
        ...previous,
        status: initialStatus,
        page: 1,
      };
    });
  }, [initialStatus]);

  /*
   * Fetch tasks.
   *
   * Depend on individual filter values,
   * not the whole filters object.
   */
  const {
    status,
    priority,
    project_unique_code,
    search,
    page,
    limit,
  } = filters;

  useEffect(() => {
    let cancelled = false;

    async function fetchTasks() {
      try {
        setLoading(true);

       

        const response = await getAllTasks({
          status,
          priority,
          project_unique_code,
          search,
          page,
          limit,
        });

        if (cancelled) {
          return;
        }

        setTasks(response.data ?? []);

        setPagination(
          response.pagination ?? {
            page,
            limit,
            total: 0,
            total_pages: 0,
          },
        );
      } catch (error) {
        console.error("Failed to fetch tasks:", error);

        if (!cancelled) {
          setTasks([]);

          setPagination({
            page,
            limit,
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
  }, [
    status,
    priority,
    project_unique_code,
    search,
    page,
    limit,
  ]);

  /*
   * Update filters.
   */
  const updateFilters = (
    partial: Partial<Omit<TaskFiltersState, "page">>,
  ) => {
    setFilters((previous) => {
      const next = {
        ...previous,
        ...partial,
        page: 1,
      };

      if (
        next.status === previous.status &&
        next.priority === previous.priority &&
        next.project_unique_code ===
          previous.project_unique_code &&
        next.search === previous.search &&
        next.limit === previous.limit
      ) {
        return previous;
      }

      return next;
    });
  };

  /*
   * Pagination.
   */
  const setPage = (page: number) => {
    setFilters((previous) => {
      if (previous.page === page) {
        return previous;
      }

      return {
        ...previous,
        page,
      };
    });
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