"use client";

import { useCallback, useEffect, useState } from "react";

import { getProjects } from "@/lib/project";
import type { Project } from "@/types/project";

let projectsCache: Project[] | null = null;
let projectsPromise: Promise<Project[]> | null = null;

export default function useProjects() {
  const [projects, setProjects] = useState<Project[]>(
    projectsCache ?? [],
  );

  const [loading, setLoading] = useState(
    projectsCache === null,
  );

  const fetchProjects = useCallback(async () => {
    try {
      // Already cached
      if (projectsCache !== null) {
        setProjects(projectsCache);
        setLoading(false);
        return;
      }

      // If another useProjects() instance is already
      // fetching, reuse the same request.
      if (!projectsPromise) {
        projectsPromise = getProjects()
          .then((response) => {
            if (!Array.isArray(response)) {
              return [];
            }

            return response;
          })
          .finally(() => {
            projectsPromise = null;
          });
      }

      const data = await projectsPromise;

      // Store globally for all useProjects() instances
      projectsCache = data;

      setProjects(data);
    } catch (error) {
      console.error(
        "Failed to fetch projects:",
        error,
      );

      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return {
    projects,
    setProjects,
    loading,
    refetch: fetchProjects,
  };
}