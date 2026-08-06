"use client";

import { useState } from "react";

import PageHeader from "@/components/common/PageHeader";
import ProjectFilters from "@/components/projects/ProjectFilters";
import ProjectStats from "@/components/projects/ProjectStats";
import ProjectTable from "@/components/projects/ProjectTable";
import ProjectFormDrawer from "@/components/projects/ProjectFormDrawer";
import { deleteProject } from "@/lib/project";

import useProjects from "@/hooks/useProjects";

import { updateProjectStatus } from "@/lib/project";
import ProjectDeleteModal from "@/components/projects/ProjectDeleteModal";

import type {
  Project,
  ProjectStatus,
} from "@/types/project";

import "@/styles/projects.css";
import toast from "react-hot-toast";
import useAuth from "@/hooks/useAuth";

export default function ProjectsPage() {
  const { projects, setProjects, loading, refetch } =
    useProjects();
  const { user } = useAuth();
  const isAdmin = user?.user_type === "admin" || user?.role === "admin";

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [owner, setOwner] = useState("");
  const [sort, setSort] = useState("latest");
  const [projectDrawerOpen, setProjectDrawerOpen] = useState(false);
  const [deleteProjectData, setDeleteProjectData] =
    useState<Project | null>(null);
  const [deleteLoading, setDeleteLoading] =
    useState(false);
  const handleDelete = (
    project: Project,
  ) => {
    setDeleteProjectData(project);
  };
  const confirmDelete = async () => {
    if (!deleteProjectData) return;

    try {
      setDeleteLoading(true);

      await deleteProject(deleteProjectData.unique_code);

      setProjects((prev) =>
        prev.filter(
          (project) =>
            project.unique_code !==
            deleteProjectData.unique_code,
        ),
      );

      toast.success(
        "Project deleted successfully.",
      );

      setDeleteProjectData(null);
    } catch (error) {
      console.error(error);

      toast.error(
        "Failed to delete project.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const owners: string[] = [
    ...new Set(
      projects
        .map((project) => project.owner_name)
        .filter(
          (ownerName): ownerName is string =>
            typeof ownerName === "string" &&
            ownerName.trim() !== "",
        ),
    ),
  ].sort();

  const activeCount = projects.filter(
    (project) => project.status === "active",
  ).length;

  const deactivatedCount = projects.filter(
    (project) => project.status === "deactivated",
  ).length;

  const completedCount = projects.filter(
    (project) => project.status === "completed",
  ).length;

  const filteredProjects = [...projects]
    .filter((project) => {
      const searchValue = search.toLowerCase().trim();

      const projectName = project.project_name ?? project.name ?? "";

      const projectCode = project.project_code ?? "";

      const matchesSearch =
        projectName.toLowerCase().includes(searchValue) ||
        projectCode.toLowerCase().includes(searchValue);

      const matchesOwner = owner === "" || project.owner_name === owner;

      const matchesStatus = status === "" || project.status === status;

      return matchesSearch && matchesOwner && matchesStatus;
    })
    .sort((a, b) => {
      const nameA = a.project_name ?? a.name ?? "";

      const nameB = b.project_name ?? b.name ?? "";

      switch (sort) {
        case "oldest":
          return (a.id ?? 0) - (b.id ?? 0);

        case "az":
          return nameA.localeCompare(nameB);

        case "za":
          return nameB.localeCompare(nameA);

        case "latest":
        default:
          return (b.id ?? 0) - (a.id ?? 0);
      }
    });

  const handleStatusChange = async (
    project: Project,
    status: ProjectStatus,
  ) => {
    try {
      await updateProjectStatus(
        project.unique_code,
        status,
      );

      setProjects((previousProjects) =>
        previousProjects.map((item) =>
          item.unique_code === project.unique_code
            ? {
              ...item,
              status,
            }
            : item,
        ),
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main className="project-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Project Management"
          title="Projects"
          subtitle="Plan, collaborate, and keep your team's work on track."
          buttonText="New Project"
          onButtonClick={() => setProjectDrawerOpen(true)}
          showButton={isAdmin}
        />

        <ProjectStats
          totalProjects={projects.length}
          openTasks={projects.reduce(
            (total, project) =>
              total + (project.tasks?.total ?? 0),
            0,
          )}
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
          activeCount={activeCount}
          deactivatedCount={deactivatedCount}
          completedCount={completedCount}
        />

        <ProjectTable
          projects={filteredProjects}
          loading={loading}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      </div>

      <ProjectFormDrawer
        open={projectDrawerOpen}
        mode="create"
        onClose={() => setProjectDrawerOpen(false)}
        onSaved={refetch}
      />

      <ProjectDeleteModal
        project={deleteProjectData}
        loading={deleteLoading}
        onClose={() => setDeleteProjectData(null)}
        onConfirm={confirmDelete}
      />
    </main>
  );
}