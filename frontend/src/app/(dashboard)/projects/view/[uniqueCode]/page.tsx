"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";

import ProjectHeader from "@/components/projects/view/ProjectHeader";
import ProjectTabs from "@/components/projects/view/ProjectTabs";
import ProjectDashboard from "@/components/projects/view/ProjectDashboard";
import ProjectUsersTable from "@/components/projects/view/ProjectUsersTable";
import ProjectDocuments from "@/components/projects/view/ProjectDocuments";
import ProjectDocumentModal from "@/components/projects/view/ProjectDocumentModal";
import ProjectClientsTable from "@/components/projects/view/ProjectClientsTable";
import TaskManager from "@/components/tasks/TaskManager";

import {
  getProject,
  getProjectUsers,
  getProjectDocuments,
} from "@/lib/project";

import type { Project } from "@/types/project";

import useAuth from "@/hooks/useAuth";

import "@/styles/project-view.css";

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

  const [project, setProject] = useState<Project | null>(null);

  const [loading, setLoading] = useState(true);

  const [userCount, setUserCount] = useState(0);

  const [clientCount, setClientCount] = useState(0);

  const [documentCount, setDocumentCount] = useState(0);

  const [activeTab, setActiveTab] = useState<Tab>("tasks");

  const [documentModalOpen, setDocumentModalOpen] =
    useState(false);

  const [documentsRefreshKey, setDocumentsRefreshKey] =
    useState(0);

  /*
   * --------------------------------------------------
   * Load project only
   * --------------------------------------------------
   *
   * IMPORTANT:
   * Do NOT load users/documents here.
   *
   * This allows the project page to render as soon
   * as the project API responds.
   */
  useEffect(() => {
    if (!uniqueCode) {
      return;
    }

    let cancelled = false;

    async function loadProject() {
      try {
        setLoading(true);

        const data = await getProject(uniqueCode);

        if (cancelled) {
          return;
        }

        setProject(data);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error(
          "Failed to load project:",
          error,
        );

        setProject(null);

        toast.error(
          "Failed to load project details.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProject();

    return () => {
      cancelled = true;
    };
  }, [uniqueCode]);

  /*
   * --------------------------------------------------
   * Load tab-specific counts
   * --------------------------------------------------
   *
   * Users count is loaded when Users tab opens.
   * Documents count is loaded when Documents tab opens.
   *
   * This keeps the default Tasks screen fast.
   */
  useEffect(() => {
    if (!uniqueCode) {
      return;
    }

    if (
      activeTab !== "users" &&
      activeTab !== "documents"
    ) {
      return;
    }

    let cancelled = false;

    async function loadTabData() {
      try {
        if (activeTab === "users") {
          const users =
            await getProjectUsers(uniqueCode);

          if (!cancelled) {
            setUserCount(
              Array.isArray(users)
                ? users.length
                : 0,
            );
          }
        }

        if (activeTab === "documents") {
          const documents =
            await getProjectDocuments(uniqueCode);

          if (!cancelled) {
            setDocumentCount(
              Array.isArray(documents)
                ? documents.length
                : 0,
            );
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Failed to load project tab data:",
            error,
          );
        }
      }
    }

    loadTabData();

    return () => {
      cancelled = true;
    };
  }, [uniqueCode, activeTab]);

  /*
   * --------------------------------------------------
   * Refresh documents after upload
   * --------------------------------------------------
   */
  const loadDocuments = async () => {
    if (!uniqueCode) {
      return;
    }

    try {
      const documents =
        await getProjectDocuments(uniqueCode);

      setDocumentCount(
        Array.isArray(documents)
          ? documents.length
          : 0,
      );
    } catch (error) {
      console.error(
        "Failed to load project documents:",
        error,
      );
    }
  };

  /*
   * --------------------------------------------------
   * Initial project loading
   * --------------------------------------------------
   */
  if (loading) {
    return (
      <main className="project-view-page">
        <div className="container-custom">
          <div className="project-loading">
            Loading project details...
          </div>
        </div>
      </main>
    );
  }

  /*
   * --------------------------------------------------
   * Project not found
   * --------------------------------------------------
   */
  if (!project) {
    return (
      <main className="project-view-page">
        <div className="container-custom">
          <div className="project-loading">
            Project not found.
          </div>
        </div>
      </main>
    );
  }

  const projectName =
    project.name ??
    project.project_name ??
    "";

  return (
    <main className="project-view-page">
      <div className="container-custom">

        {/* ================================
            PROJECT HEADER
        ================================= */}
        <ProjectHeader
          projectName={projectName}
          description={project.description}
          status={project.status}
        />

        {/* ================================
            PROJECT TABS
        ================================= */}
        <ProjectTabs
          activeTab={activeTab}
          onTabChange={(tab) =>
            setActiveTab(tab as Tab)
          }
          taskCount={
            project.tasks?.total ?? 0
          }
          userCount={userCount}
          clientCount={clientCount}
          documentCount={documentCount}
          isClient={isClient}
          isEmployee={isEmployee}
        />

        {/* ================================
            DASHBOARD
        ================================= */}
        {activeTab === "dashboard" && (
          <ProjectDashboard
            uniqueCode={uniqueCode}
          />
        )}

        {/* ================================
            TASKS
        ================================= */}
        {activeTab === "tasks" && (
          <TaskManager
            projectCode={uniqueCode}
            projectName={projectName}
            lockProject
          />
        )}

        {/* ================================
            USERS
        ================================= */}
        {activeTab === "users" && (
          <ProjectUsersTable
            projectCode={uniqueCode}
            onUserCountChange={setUserCount}
          />
        )}

        {/* ================================
            CLIENTS
        ================================= */}
        {activeTab === "clients" && (
          <ProjectClientsTable
            projectCode={uniqueCode}
            onClientCountChange={setClientCount}
          />
        )}

        {/* ================================
            DOCUMENTS
        ================================= */}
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

      {/* ================================
          DOCUMENT UPLOAD MODAL
      ================================= */}
      <ProjectDocumentModal
        open={documentModalOpen}
        projectCode={uniqueCode}
        onClose={() =>
          setDocumentModalOpen(false)
        }
        onUploaded={async () => {
          setDocumentModalOpen(false);

          await loadDocuments();

          setDocumentsRefreshKey(
            (previous) => previous + 1,
          );
        }}
      />
    </main>
  );
}