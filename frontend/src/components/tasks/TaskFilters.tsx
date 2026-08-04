"use client";

import { Search } from "lucide-react";

import "@/styles/task-filters.css";

import type { Project } from "@/types/project";
import type { TaskFiltersState } from "@/types/task";

type Props = {
  filters: TaskFiltersState;

  onChange: (
    partial: Partial<Omit<TaskFiltersState, "page">>,
  ) => void;

  projects: Project[];

  disableProject?: boolean;
};

export default function TaskFilters({
  filters,
  onChange,
  projects,
  disableProject = false,
}: Props) {
  return (
    <div className="task-filters">
      <div className="task-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={(event) =>
            onChange({
              search: event.target.value,
            })
          }
        />
      </div>

      <select
        value={filters.project_unique_code}
        disabled={disableProject}
        onChange={(event) =>
          onChange({
            project_unique_code: event.target.value,
          })
        }
      >
        <option value="">All Projects</option>

        {projects.map((project) => (
          <option
            key={project.unique_code}
            value={project.unique_code}
          >
            {project.project_name ?? project.name}
          </option>
        ))}
      </select>

      <select
        value={filters.status}
        onChange={(event) =>
          onChange({
            status:
              event.target
                .value as TaskFiltersState["status"],
          })
        }
      >
        <option value="all">All Status</option>
        <option value="open">Open</option>
        <option value="pending">Pending</option>
        <option value="in_progress">
          In Progress
        </option>
        <option value="completed">
          Completed
        </option>
        <option value="closed">Closed</option>
      </select>

      <select
        value={filters.priority}
        onChange={(event) =>
          onChange({
            priority:
              event.target
                .value as TaskFiltersState["priority"],
          })
        }
      >
        <option value="">All Priority</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
        <option value="none">None</option>
      </select>
    </div>
  );
}