"use client";

type Props = {
  projectName: string;
  description: string;
  status: string;
};

export default function ProjectHeader({
  projectName,
  description,
  status,
}: Props) {
  return (
    <section className="project-header-card">
      <div className="project-meta">
        <span className={`project-status ${status}`}>
          {status}
        </span>
      </div>

      <h2>{projectName}</h2>

      <p>{description}</p>
    </section>
  );
}
