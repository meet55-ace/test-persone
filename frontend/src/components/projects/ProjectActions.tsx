"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import useAuth from "@/hooks/useAuth";

import type { ProjectStatus } from "@/types/project";

type Props = {
  uniqueCode: string;
  projectName: string;
  status: ProjectStatus;

  onDelete: () => void;

  onStatusChange: (
    status: ProjectStatus,
  ) => void;
};

export default function ProjectActions({
  uniqueCode,
  projectName,
  status,
  onDelete,
  onStatusChange,
}: Props) {
  const { user } = useAuth();
  const isAdmin = user?.user_type === "admin";

  return (
    <div className="table-actions">
      <Link
        href={`/projects/view/${uniqueCode}`}
        className="view-btn"
        title="View"
      >
        <Eye size={18} />
      </Link>

      {isAdmin && (
        <>
          <Link
            href={`/projects/edit/${uniqueCode}`}
            className="edit-btn"
            title="Edit"
          >
            <Pencil size={18} />
          </Link>

          <button
            type="button"
            className="delete-btn"
            title={`Delete ${projectName}`}
            onClick={onDelete}
          >
            <Trash2 size={18} />
          </button>

          <select
            className="project-status-select"
            value={status}
            onChange={(event) =>
              onStatusChange(
                event.target.value as ProjectStatus,
              )
            }
          >
            <option value="active">Active</option>
            <option value="deactivated">Deactivated</option>
            <option value="completed">Completed</option>
          </select>
        </>
      )}
    </div>
  );
}