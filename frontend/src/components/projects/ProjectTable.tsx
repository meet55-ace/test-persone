
"use client";

import { useState } from "react";
import Link from "next/link";

import AssigneeCell from "@/components/tasks/AssigneeCell";
import ProjectActions from "./ProjectActions";
import ProjectProgress from "./ProjectProgress";
import ProjectStatus from "./ProjectStatus";

import { formatDateDMY } from "@/lib/utils";

import type {
  Project,
  ProjectStatus as Status,
} from "@/types/project";

type Props = {
  projects: Project[];
  loading?: boolean;
  isClient?: boolean;

  onStatusChange: (
    project: Project,
    status: Status,
  ) => void;

  onDelete: (
    project: Project,
  ) => void;

  onEditClick?: (project: Project) => void;
  onAssignClick?: (project: Project) => void;
};

export default function ProjectTable({
  projects,
  loading = false,
  isClient = false,
  onStatusChange,
  onDelete,
  onEditClick,
  onAssignClick,
}: Props) {
  const [openMenuCode, setOpenMenuCode] =
    useState<string | null>(null);

  // Completed projects ko table se hide karo
  const visibleProjects = projects.filter(
    (project) => project.status !== "closed",
  );

  if (loading) {
    return (
      <div className="task-empty">
        Loading...
      </div>
    );
  }

  if (!visibleProjects.length) {
    return (
      <div className="task-empty">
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

            {!isClient && <th>Owner</th>}

            <th>Tasks</th>

            <th>Start Date</th>

            <th>End Date</th>

            <th>Status</th>

            {!isClient && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {visibleProjects.map((project) => {
            const isMenuOpen =
              openMenuCode === project.unique_code;

           

            return (
              <tr
                key={project.unique_code}
                className={
                  isMenuOpen
                    ? "active-menu-row"
                    : ""
                }
              >
                <td>
                  <div className="project-name">
                    <Link
                      href={`/projects/view/${project.unique_code}`}
                    >
                      <h4>
                        {project.project_name}
                      </h4>

                      <span>
                        {project.project_code}
                      </span>
                    </Link>
                  </div>
                </td>

                {!isClient && (
                  <td>
                    <div className="project-owner-cell">
                      <AssigneeCell
                        assignees={
                          project.owner_name
                            ? [
                              {
                                unique_code:
                                  project.owner_code ??
                                  project.unique_code,
                                name:
                                  project.owner_name,
                              },
                            ]
                            : []
                        }
                        ownerName={
                          project.owner_name ??
                          "Unassigned"
                        }
                        extraCount={Math.max(
                          (project.users_count ??
                            project.users ??
                            1) - 1,
                          0,
                        )}
                        showCountText={false}
                        onClick={
                          onAssignClick
                            ? () =>
                              onAssignClick(
                                project,
                              )
                            : undefined
                        }
                      />
                    </div>
                  </td>
                )}

                <td>
                  <ProjectProgress
                    total={project.tasks?.total ?? 0}
                    closed={project.tasks?.completed ?? 0}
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

                {!isClient && (
                  <td>
                    <ProjectActions
                      uniqueCode={
                        project.unique_code
                      }
                      projectName={
                        project.project_name ??
                        project.name ??
                        ""
                      }
                      status={project.status}
                      isOpen={isMenuOpen}
                      onToggleOpen={(open) =>
                        setOpenMenuCode(
                          open
                            ? project.unique_code
                            : null,
                        )
                      }
                      onEdit={
                        onEditClick
                          ? () =>
                            onEditClick(
                              project,
                            )
                          : undefined
                      }
                      onDelete={() =>
                        onDelete(project)
                      }
                      onStatusChange={(status) =>
                        onStatusChange(
                          project,
                          status,
                        )
                      }
                    />
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

