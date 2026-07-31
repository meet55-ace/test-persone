"use client";

import { useEffect, useState } from "react";

import { getProjectDashboard } from "@/lib/project";

import type { ProjectDashboard } from "@/types/project-dashboard";

export default function useProjectDashboard(uniqueCode: string) {
  const [dashboard, setDashboard] = useState<ProjectDashboard | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await getProjectDashboard(uniqueCode);

        setDashboard(response);
      } finally {
        setLoading(false);
      }
    }

    if (uniqueCode) {
      fetchDashboard();
    }
  }, [uniqueCode]);

  return {
    dashboard,
    loading,
  };
}
