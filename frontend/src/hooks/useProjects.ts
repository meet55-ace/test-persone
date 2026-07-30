"use client";

import { useEffect, useState } from "react";

import { getProjects } from "@/lib/project";

import type { Project } from "@/types/project";

export default function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const response = await getProjects();

        setProjects(response);
      } catch (error) {
        console.error(error);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  return {
    projects,
    setProjects,
    loading,
  };
}