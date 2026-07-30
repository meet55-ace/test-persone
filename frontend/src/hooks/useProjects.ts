"use client";

import { useEffect, useState } from "react";

import { getProjects } from "@/lib/project";

import type { Project } from "@/types/project";

type ProjectTab = "active" | "completed" | "all";

type ProjectsResponse = {
  projects?: Project[];
  data?: Project[];
};

export default function useProjects(
  activeTab: ProjectTab = "all",
) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        setLoading(true);

        const status =
          activeTab === "all"
            ? undefined
            : activeTab;

        const response = (await getProjects(
          status,
        )) as Project[] | ProjectsResponse;

        console.log("Selected tab:", activeTab);

        console.log("Projects API:", response);

        if (Array.isArray(response)) {
          setProjects(response);
        } else {
          setProjects(
            response.projects ??
              response.data ??
              [],
          );
        }
      } catch (error) {
        console.error(
          "Failed to fetch projects:",
          error,
        );

        setProjects([]);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, [activeTab]);

  return {
    projects,
    loading,
    setProjects,
  };
}