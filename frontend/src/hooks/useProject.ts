"use client";

import { useEffect, useState } from "react";

import { getProject } from "@/lib/project";

import type { Project } from "@/types/project";

export default function useProject(uniqueCode: string) {
  const [project, setProject] = useState<Project | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProject() {
      try {
        const response = await getProject(uniqueCode);

        console.log("Project API:", response);

        setProject(response);
      } catch (error) {
        console.error(error);
        setProject(null);
      } finally {
        setLoading(false);
      }
    }

    if (uniqueCode) {
      fetchProject();
    }
  }, [uniqueCode]);

  return {
    project,
    loading,
    setProject,
  };
}