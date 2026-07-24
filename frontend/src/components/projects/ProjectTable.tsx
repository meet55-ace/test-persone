"use client";

import ProjectActions from "./ProjectActions";
import ProjectProgress from "./ProjectProgress";

type Project = {
  id: number;
  project_code: string;
  project_name: string;
  owner_name: string;

  tasks: {
    total: number;
    percent_complete: number;
  };

  start_date: string;
  end_date: string;

  status: "active" | "inactive";
};

type Props = {
  projects: Project[];

  loading?: boolean;

  onStatusToggle: (project: Project) => void;
};

export default function ProjectTable({
  projects,
  loading = false,
  onStatusToggle,
}: Props) {
  if (loading) {
    return <div className="project-empty">Loading...</div>;
  }

  if (!projects.length) {
    return <div className="project-empty">No projects found.</div>;
  }

  return (
    <div className="project-table-wrapper">
      <table className="project-table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Owner</th>
            <th>Tasks</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {projects.map((project) => (
            <tr key={project.id}>
              <td>
                <div className="project-name">
                  <h4>{project.project_name}</h4>

                  <span>{project.project_code}</span>
                </div>
              </td>

              <td>{project.owner_name}</td>

              <td>
                <ProjectProgress
                  total={project.tasks.total}
                  percent={project.tasks.percent_complete}
                />
              </td>

              <td>{project.start_date}</td>

              <td>{project.end_date}</td>

              <td>
                <span className={`project-status ${project.status}`}>
                  {project.status}
                </span>
              </td>

              <td>
                <ProjectActions
                  uniqueCode={project.project_code}
                  status={project.status}
                  onStatusToggle={() => onStatusToggle(project)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
