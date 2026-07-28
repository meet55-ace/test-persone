"use client";

import ProjectActions from "./ProjectActions";
import ProjectProgress from "./ProjectProgress";
import ProjectStatus from "./ProjectStatus";

import { formatDateDMY } from "@/lib/utils";

import type { Project } from "@/types/project";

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
    return (
      <div className="project-empty">
        Loading...
      </div>
    );
  }

  if (!projects.length) {
    return (
      <div className="project-empty">
        No projects found.
      </div>
    );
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
            <tr key={project.unique_code}>
              <td>
                <div className="project-name">
                  <h4>
                    {project.project_name}
                  </h4>

                  <span>
                    {project.project_code}
                  </span>
                </div>
              </td>

              <td>
                {project.owner_name ?? "—"}
              </td>

              <td>
                <ProjectProgress
                  total={
                    project.tasks?.total ?? 0
                  }
                  percent={
                    project.tasks
                      ?.percent_complete ?? 0
                  }
                />
              </td>

              <td>
                {formatDateDMY(
                  project.start_date,
                )}
              </td>

              <td>
                {formatDateDMY(
                  project.end_date,
                )}
              </td>

              <td>
                <ProjectStatus
                  status={project.status}
                />
              </td>

              <td>
                <ProjectActions
                  uniqueCode={
                    project.unique_code
                  }
                  status={
                    project.status
                  }
                  onStatusToggle={() =>
                    onStatusToggle(project)
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}