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

type ProjectTab = "active" | "completed" | "all";

export default function ProjectsPage() {
  // Show all projects by default
  const [activeTab, setActiveTab] =
    useState<ProjectTab>("all");

  // Fetch all projects only once
  const {
    projects,
    setProjects,
    loading,
  } = useProjects();

  // Filters
  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState("");

  const [owner, setOwner] =
    useState("");

  const [sort, setSort] =
    useState("latest");

  // Get unique owner names
  const owners: string[] = [
    ...new Set(
      projects
        .map(
          (project) =>
            project.owner_name,
        )
        .filter(
          (
            ownerName,
          ): ownerName is string =>
            typeof ownerName ===
              "string" &&
            ownerName.trim() !== "",
        ),
    ),
  ].sort();

  // Counts from all projects
  const activeCount =
    projects.filter(
      (project) =>
        project.status ===
        "active",
    ).length;

  const completedCount =
    projects.filter(
      (project) =>
        project.status ===
        "completed",
    ).length;

  const totalCount =
    projects.length;

  // Filter project table
  const filteredProjects = [
    ...projects,
  ]
    .filter((project) => {
      const searchValue =
        search
          .toLowerCase()
          .trim();

      const projectName =
        (
          project.project_name ??
          ""
        ).toLowerCase();

      const projectCode =
        (
          project.project_code ??
          ""
        ).toLowerCase();

      // Search filter
      const matchesSearch =
        projectName.includes(
          searchValue,
        ) ||
        projectCode.includes(
          searchValue,
        );

      // Owner filter
      const matchesOwner =
        owner === "" ||
        project.owner_name ===
          owner;

      // Status dropdown filter
      const matchesStatus =
        status === "" ||
        project.status ===
          status;

      // Tab filter
      const matchesTab =
        activeTab === "all" ||
        project.status ===
          activeTab;

      return (
        matchesSearch &&
        matchesOwner &&
        matchesStatus &&
        matchesTab
      );
    })
    .sort((a, b) => {
      switch (sort) {
        case "oldest":
          return (
            (a.id ?? 0) -
            (b.id ?? 0)
          );

        case "az":
          return (
            a.project_name
              .localeCompare(
                b.project_name,
              )
          );

        case "za":
          return (
            b.project_name
              .localeCompare(
                a.project_name,
              )
          );

        case "latest":
        default:
          return (
            (b.id ?? 0) -
            (a.id ?? 0)
          );
      }
    });

  // Update status in frontend state
  const handleStatusToggle = (
    project: Project,
  ) => {
    const newStatus =
      project.status === "active"
        ? "deactivated"
        : "active";

    setProjects(
      (previousProjects) =>
        previousProjects.map(
          (item) =>
            item.unique_code ===
            project.unique_code
              ? {
                  ...item,
                  status:
                    newStatus,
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
          totalProjects={
            totalCount
          }
          openTasks={
            projects.reduce(
              (
                total,
                project,
              ) =>
                total +
                (
                  project.tasks
                    ?.total ?? 0
                ),
              0,
            )
          }
        />

        <ProjectTabs
          activeTab={
            activeTab
          }
          setActiveTab={
            setActiveTab
          }
          activeCount={
            activeCount
          }
          completedCount={
            completedCount
          }
          totalCount={
            totalCount
          }
        />

        <ProjectFilters
          search={search}
          setSearch={
            setSearch
          }
          status={status}
          setStatus={
            setStatus
          }
          owner={owner}
          setOwner={
            setOwner
          }
          sort={sort}
          setSort={
            setSort
          }
          owners={owners}
        />

        <ProjectTable
          projects={
            filteredProjects
          }
          loading={
            loading
          }
          onStatusToggle={
            handleStatusToggle
          }
        />
      </div>
    </main>
  );
}