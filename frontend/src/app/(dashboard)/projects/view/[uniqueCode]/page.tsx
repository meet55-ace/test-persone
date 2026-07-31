"use client";

import { useEffect, useState } from "react";

import { useParams } from "next/navigation";

import toast from "react-hot-toast";

import PageHeader from "@/components/common/PageHeader";
import ProjectHeader from "@/components/projects/view/ProjectHeader";
import ProjectTabs from "@/components/projects/view/ProjectTabs";
import ProjectDashboard from "@/components/projects/view/ProjectDashboard";

import { getProject } from "@/lib/project";

import type { Project } from "@/types/project";

import "@/styles/project-view.css";

export default function ViewProjectPage() {
  const { uniqueCode } = useParams<{
    uniqueCode: string;
  }>();

  const [project, setProject] = useState<Project | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProject() {
      try {
        const response = await getProject(uniqueCode);

        setProject(response);
      } catch (error) {
        console.error(error);

        toast.error("Failed to load project.");
      } finally {
        setLoading(false);
      }
    }

    fetchProject();
  }, [uniqueCode]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!project) {
    return <div className="container-custom">Project not found.</div>;
  }

  return (
    <main className="project-view-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Projects"
          breadcrumbLink="/projects"
          currentPage="View Project"
        />

        <ProjectHeader
          projectName={project.name ?? project.project_name ?? ""}
          description={project.description ?? ""}
          status={project.status}
        />

        <ProjectTabs />

        <ProjectDashboard uniqueCode={uniqueCode} />
      </div>
    </main>
  );
}
