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
    async function fetchProject() {
      try {
        const [
          projectResponse,
          users,
          documents,
        ] = await Promise.all([
          getProject(uniqueCode),
          getProjectUsers(uniqueCode),
          getProjectDocuments(uniqueCode),
        ]);

        setProject(projectResponse);
        setUserCount(users.length);
        setDocumentCount(documents.length);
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
    return (
      <div className="container-custom">
        Project not found.
      </div>
    );
  }
//sfsdfsdf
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