"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";

import ProjectStatus from "@/components/projects/ProjectStatus";
import ProjectProgress from "@/components/projects/ProjectProgress";

import { getProject } from "@/lib/project";

import type { Project } from "@/types/project";

export default function ViewProjectPage() {
  const params = useParams<{ uniqueCode: string }>();

  const uniqueCode = params.uniqueCode;

  const [project, setProject] = useState<Project | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProject() {
      try {
        setLoading(true);
        setError(null);

        const projectData = await getProject(uniqueCode);

        console.log(
          "Project API response:",
          projectData,
        );

        setProject(projectData);
      } catch (err) {
        console.error(
          "Failed to fetch project:",
          err,
        );

        setError("Failed to load project.");
        setProject(null);
      } finally {
        setLoading(false);
      }
    }

    if (uniqueCode) {
      fetchProject();
    }
  }, [uniqueCode]);

  if (loading) {
    return (
      <main className="project-page">
        <div className="container-custom">
          <div className="project-empty">
            Loading project...
          </div>
        </div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="project-page">
        <div className="container-custom">
          <div className="project-empty">
            {error ?? "Project not found."}
          </div>

          <Link
            href="/projects"
            className="btn-secondary"
          >
            <ArrowLeft size={16} />
            Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="project-page">
      <div className="container-custom">
        <div className="project-view-header">
          <Link
            href="/projects"
            className="btn-secondary"
          >
            <ArrowLeft size={16} />
            Back
          </Link>

          <Link
            href={`/projects/edit/${uniqueCode}`}
            className="btn-primary"
          >
            <Pencil size={16} />
            Edit Project
          </Link>
        </div>

        <div className="project-form-card">
          <div className="project-view-title">
            <div>
              <h2>
                {project.project_name}
              </h2>

              <span>
                {project.project_code}
              </span>
            </div>

            <ProjectStatus
              status={project.status}
            />
          </div>

          {project.description && (
            <div className="form-group">
              <label>
                Description
              </label>

              <p>
                {project.description}
              </p>
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label>
                Project Owner
              </label>

              <p>
                {project.owner_name ?? "—"}
              </p>
            </div>

            <div className="form-group">
              <label>
                Start Date
              </label>

              <p>
                {project.start_date || "—"}
              </p>
            </div>

            <div className="form-group">
              <label>
                End Date
              </label>

              <p>
                {project.end_date || "—"}
              </p>
            </div>

            <div className="form-group">
              <label>
                Status
              </label>

              <p>
                {project.status}
              </p>
            </div>
          </div>

          {project.tasks && (
            <div className="project-view-progress">
              <h3>
                Project Progress
              </h3>

              <ProjectProgress
                total={
                  project.tasks.total
                }
                percent={
                  project.tasks.percent_complete
                }
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}