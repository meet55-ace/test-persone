"use client";

type Props = {
  projectName?: string;
  description?: string;
  status?: string;
};

export default function ProjectHeader({
  projectName = "Project Name",
  description = "Project description will appear here.",
  status = "Active",
}: Props) {
  return (
    <section className="project-header-card">
      <div className="project-meta">
        <div className="status-block">
          <strong>{status}</strong>
        </div>
      </div>
      <h2>{projectName}</h2>

      <p>{description}</p>

    </section>
  );
}