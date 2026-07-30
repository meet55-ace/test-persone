"use client";

import { useParams } from "next/navigation";

import PageHeader from "@/components/common/PageHeader";

// import "@/styles/project-view.css";
import useProject from "@/hooks/useProject";

export default function ViewProjectPage() {
  const { uniqueCode } = useParams<{
    uniqueCode: string;
  }>();

  const { project, loading } = useProject(uniqueCode);

  if (loading) {
    return (
      <main className="project-page">
        <div className="container-custom">
          <div>Loading...</div>
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="project-page">
        <div className="container-custom">
          <div>Project not found.</div>
        </div>
      </main>
    );
  }

  return (
    <main className="project-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Project Management"
          title={project.project_name}
          subtitle="Project Details"
        />

        <div className="project-view-card">
          <div className="project-view-grid">
            <div>
              <label>Project Code</label>
              <p>{project.project_code}</p>
            </div>

            <div>
              <label>Project Name</label>
              <p>{project.project_name}</p>
            </div>

            <div>
              <label>Owner</label>
              <p>{project.owner_name}</p>
            </div>

            <div>
              <label>Status</label>
              <p>{project.status}</p>
            </div>

            <div>
              <label>Start Date</label>
              <p>{project.start_date}</p>
            </div>

            <div>
              <label>End Date</label>
              <p>{project.end_date}</p>
            </div>

            <div>
              <label>Total Tasks</label>
              <p>{project.tasks.total}</p>
            </div>

            <div>
              <label>Progress</label>
              <p>{project.tasks.percent_complete}%</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}