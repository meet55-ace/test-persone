"use client";

// import { useParams } from "next/navigation";

import PageHeader from "@/components/common/PageHeader";

import ProjectHeader from "@/components/projects/view/ProjectHeader";
import ProjectTabs from "@/components/projects/view/ProjectTabs";
import ProjectDashboard from "@/components/projects/view/ProjectDashboard";

import "@/styles/project-view.css";

export default function ViewProjectPage() {
  // const { uniqueCode } = useParams<{
  //   uniqueCode: string;
  // }>();

  return (
    <main className="project-view-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Projects"
          breadcrumbLink="/projects"
          currentPage="View Project"
        />

        <ProjectHeader />

        <ProjectTabs />

        <ProjectDashboard />
      </div>
    </main>
  );
}