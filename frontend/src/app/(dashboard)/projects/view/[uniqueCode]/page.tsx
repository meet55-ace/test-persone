"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";

import PageHeader from "@/components/common/PageHeader";
import ProjectHeader from "@/components/projects/view/ProjectHeader";
import ProjectTabs from "@/components/projects/view/ProjectTabs";
import ProjectDashboard from "@/components/projects/view/ProjectDashboard";
import ProjectUsersTable from "@/components/projects/view/ProjectUsersTable";
import ProjectDocuments from "@/components/projects/view/ProjectDocuments";
import ProjectDocumentModal from "@/components/projects/view/ProjectDocumentModal";
import TaskManager from "@/components/tasks/TaskManager";

import {
  getProject,
  getProjectUsers,
  getProjectDocuments,
} from "@/lib/project";

import type { Project } from "@/types/project";

import "@/styles/project-view.css";

import ProjectClientsTable from "@/components/projects/view/ProjectClientsTable";
import useAuth from "@/hooks/useAuth";

type Tab =
  | "dashboard"
  | "tasks"
  | "users"
  | "clients"
  | "documents";

export default function ViewProjectPage() {
  const { uniqueCode } = useParams<{
    uniqueCode: string;
  }>();

  const { user } = useAuth();
  const isClient = user?.role === "client";
  const isEmployee = (user?.user_type === "user" || user?.role === "employee") && user?.role !== "pm" && user?.role !== "project_manager" && user?.user_type !== "admin";

  const [project, setProject] =
    useState<Project | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [userCount, setUserCount] =
    useState(0);

  const [clientCount, setClientCount] =
    useState(0);

  const [documentCount, setDocumentCount] =
    useState(0);

  const [activeTab, setActiveTab] =
    useState<Tab>("tasks");

  const [
    documentModalOpen,
    setDocumentModalOpen,
  ] = useState(false);

  // used to refresh ProjectDocuments component
  const [documentsRefreshKey, setDocumentsRefreshKey] =
    useState(0);

  const loadDocuments = async () => {
    try {
      const documents =
        await getProjectDocuments(uniqueCode);

      setDocumentCount(documents.length);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    async function loadData() {
      if (!uniqueCode) return;

      try {
        setLoading(true);

        const projectData = await getProject(uniqueCode);

        setProject(projectData);

        const usersData = await getProjectUsers(uniqueCode);

        setUserCount(usersData.length);

        const documentsData = await getProjectDocuments(
          uniqueCode,
        );

        setDocumentCount(documentsData.length);
      } catch (error) {
        console.error(error);

        toast.error("Failed to load project details.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [uniqueCode]);

  if (loading) {
    return (
      <main className="project-view-page">
        <div className="container-custom">
          <div className="project-empty">
            Loading project details...
          </div>
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="project-view-page">
        <div className="container-custom">
          <PageHeader
            breadcrumb="Projects"
            breadcrumbLink="/projects"
            currentPage="View Project"
          />

          <div className="project-empty">
            Project not found.
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="project-view-page">
        <div className="container-custom">
          <PageHeader
            breadcrumb="Projects"
            breadcrumbLink="/projects"
            currentPage="View Project"
          />

          <ProjectHeader
            projectName={
              project.name ??
              project.project_name ??
              ""
            }
            description={project.description}
            status={project.status}
          />

          <ProjectTabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
            taskCount={
              project.tasks?.total ?? 0
            }
            userCount={userCount}
            clientCount={clientCount}
            documentCount={documentCount}
            isClient={isClient}
            isEmployee={isEmployee}
          />

          {activeTab === "dashboard" && (
            <ProjectDashboard
              uniqueCode={uniqueCode}
            />
          )}

          {activeTab === "tasks" && (
            <TaskManager
              projectCode={uniqueCode}
              lockProject
            />
          )}

          {activeTab === "users" && (
            <ProjectUsersTable
              projectCode={uniqueCode}
              onUserCountChange={setUserCount}
            />
          )}

          {activeTab === "clients" && (
            <ProjectClientsTable
              projectCode={uniqueCode}
              onClientCountChange={setClientCount}
            />
          )}

          {activeTab === "documents" && (
            <ProjectDocuments
              key={documentsRefreshKey}
              projectCode={uniqueCode}
              onUpload={() =>
                setDocumentModalOpen(true)
              }
            />
          )}
        </div>
      </main>

      <ProjectDocumentModal
        open={documentModalOpen}
        projectCode={uniqueCode}
        onClose={() =>
          setDocumentModalOpen(false)
        }
        onUploaded={() => {
          setDocumentModalOpen(false);

          // update tab count
          loadDocuments();

          // refresh documents table
          setDocumentsRefreshKey(
            (prev) => prev + 1,
          );
        }}
      />
    </>
  );
}