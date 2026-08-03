"use client";

import { useEffect, useState } from "react";

import { getProjectDocuments } from "@/lib/project";

import type { ProjectDocument } from "@/types/project-document";

export default function useProjectDocuments(
  projectCode: string,
) {
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDocuments() {
      try {
        setLoading(true);

        const response =
          await getProjectDocuments(projectCode);

        setDocuments(response);
      } catch (error) {
        console.error(error);
        setDocuments([]);
      } finally {
        setLoading(false);
      }
    }

    if (projectCode) {
      fetchDocuments();
    }
  }, [projectCode]);

  return {
    documents,
    loading,
    refresh: async () => {
      const response =
        await getProjectDocuments(projectCode);

      setDocuments(response);
    },
  };
}