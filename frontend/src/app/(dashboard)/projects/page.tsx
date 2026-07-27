"use client";

import { useState } from "react";

import PageHeader from "@/components/common/PageHeader";
import ProjectFilters from "@/components/projects/ProjectFilters";
import ProjectStats from "@/components/projects/ProjectStats";
import ProjectTable from "@/components/projects/ProjectTable";
import ProjectTabs from "@/components/projects/ProjectTabs";

import useProjects from "@/hooks/useProjects";

import type { Project } from "@/types/project";

import "@/styles/projects.css";

export default function ProjectsPage() {
  const { projects, setProjects, loading } = useProjects();

  const [activeTab, setActiveTab] = useState<"active" | "completed" | "all">(
    "active",
  );

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const [owner, setOwner] = useState("");

  const [sort, setSort] = useState("latest");

  const owners = [
    ...new Set(projects.map((project) => project.owner_name).filter(Boolean)),
  ].sort();

  const filteredProjects = [...projects]
    .filter((project) => {
      const value = search.toLowerCase();

      const matchesSearch =
        project.project_name.toLowerCase().includes(value) ||
        project.project_code.toLowerCase().includes(value);

      const matchesOwner = owner === "" || project.owner_name === owner;

      // Status dropdown filter
      if (status && project.status !== status) {
        return false;
      }

      // Tabs filter
      if (activeTab === "active" && project.status !== "active") {
        return false;
      }

      if (activeTab === "completed" && project.tasks.percent_complete !== 100) {
        return false;
      }

      return matchesSearch && matchesOwner;
    })
    .sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.id - b.id;

        case "az":
          return a.project_name.localeCompare(b.project_name);

        case "za":
          return b.project_name.localeCompare(a.project_name);

        default:
          return b.id - a.id;
      }
    });

  

  const handleStatusToggle = (project: Project) => {
    const newStatus = project.status === "active" ? "deactivated" : "active";

    setProjects((prev) =>
      prev.map((item) =>
        item.project_code === project.project_code
          ? {
              ...item,
              status: newStatus,
            }
          : item,
      ),
    );
  };

  return (
    <main className="project-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Project Management"
          title="Projects"
          subtitle="Plan, collaborate, and keep your team's work on track."
          buttonText="New Project"
          buttonLink="/projects/add"
          showButton
        />

        <ProjectStats
          totalProjects={projects.length}
          openTasks={projects.reduce(
            (total, project) => total + project.tasks.total,
            0,
          )}
        />

        <ProjectTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeCount={
            projects.filter((project) => project.status === "active").length
          }
          completedCount={
            projects.filter((project) => project.tasks.percent_complete === 100)
              .length
          }
          totalCount={projects.length}
        />

        <ProjectFilters
          search={search}
          setSearch={setSearch}
          status={status}
          setStatus={setStatus}
          owner={owner}
          setOwner={setOwner}
          sort={sort}
          setSort={setSort}
          owners={owners}
        />

        <ProjectTable
          projects={filteredProjects}
          loading={loading}
          onStatusToggle={handleStatusToggle}
        />
      </div>
    </main>
  );
}
