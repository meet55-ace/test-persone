"use client";

import { useState } from "react";

import PageHeader from "@/components/common/PageHeader";
import ProjectFilters from "@/components/projects/ProjectFilters";
import ProjectTable from "@/components/projects/ProjectTable";
import ProjectFormDrawer from "@/components/projects/ProjectFormDrawer";
import ProjectAssignModal from "@/components/projects/ProjectAssignModal";
import { X, Funnel, FolderKanban, ClipboardList } from "lucide-react";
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
  const [projectDrawerMode, setProjectDrawerMode] =
    useState<"create" | "edit">("create");
  const [projectToEdit, setProjectToEdit] =
    useState<string>("");
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignProjectCode, setAssignProjectCode] =
    useState<string>("");
  const [assignProjectName, setAssignProjectName] =
    useState<string>("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [deleteProjectData, setDeleteProjectData] =
    useState<Project | null>(null);
  const [deleteLoading, setDeleteLoading] =
    useState(false);
  const handleDelete = (
    project: Project,
  ) => {
    setDeleteProjectData(project);
  };

  const openEditProject = (project: Project) => {
    setProjectDrawerMode("edit");
    setProjectToEdit(project.unique_code);
    setProjectDrawerOpen(true);
  };

  const openAssignProject = (project: Project) => {
    setAssignProjectCode(project.unique_code);
    setAssignProjectName(
      project.project_name ?? project.name ?? project.unique_code,
    );
    setAssignModalOpen(true);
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
          title="Projects"
          subtitle="Plan, collaborate, and keep your team's work on track."
          stats={
            <div className="page-header-mini-stats">
              <div className="mini-stat-card">
                <div className="mini-stat-icon green">
                  <FolderKanban size={16} />
                </div>
                <div>
                  <strong>{projects.length}</strong>
                  <span>Projects</span>
                </div>
              </div>
              <div className="mini-stat-card">
                <div className="mini-stat-icon blue">
                  <ClipboardList size={16} />
                </div>
                <div>
                  <strong> {projects.reduce((total, project) => { const allTasks = project.tasks?.total ?? 0; const completedTasks = project.tasks?.completed ?? 0; const openTasks = Math.max(allTasks - completedTasks, 0,); return total + openTasks; }, 0,)} </strong>
                  <span>Tasks</span>
                </div>
              </div>
            </div>
          }
          buttonText="New Project"
          onButtonClick={() => {
            setProjectDrawerMode("create");
            setProjectToEdit("");
            setProjectDrawerOpen(true);
          }}
          showButton={isAdmin}
          extraAction={
            <button
              type="button"
              className="page-header-icon-button"
              title="Filter Projects"
              onClick={() => setFiltersOpen(true)}
            >
              <Funnel size={18} />
            </button>
          }
        />

        {filtersOpen && (
          <button
            type="button"
            className="project-filter-backdrop"
            onClick={() => setFiltersOpen(false)}
          />
        )}

        <aside
          className={`project-filter-drawer${filtersOpen ? " open" : ""
            }`}
        >
          <div className="project-filter-drawer-header">
            <div>
              <h2>Filters</h2>
              <span>Refine project list</span>
            </div>
            <button
              type="button"
              className="page-header-icon-button"
              onClick={() => setFiltersOpen(false)}
              title="Close filters"
            >
              <X size={18} />
            </button>
          </div>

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
          />
        </aside>

        <ProjectTable
          projects={filteredProjects}
          loading={loading}
          isClient={user?.role === "client"}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
          onEditClick={isAdmin ? openEditProject : undefined}
          onAssignClick={isAdmin ? openAssignProject : undefined}
        />
      </div>

      <ProjectAssignModal
        open={assignModalOpen}
        projectCode={assignProjectCode}
        projectName={assignProjectName}
        onClose={() => setAssignModalOpen(false)}
        onSaved={refetch}
      />

      <ProjectFormDrawer
        open={projectDrawerOpen}
        mode={projectDrawerMode}
        projectCode={projectToEdit}
        onClose={() => {
          setProjectDrawerOpen(false);
          setProjectToEdit("");
        }}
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