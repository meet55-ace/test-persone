"use client";

import Link from "next/link";

import { Eye, Pencil, CircleOff, CircleCheck } from "lucide-react";

type Props = {
  uniqueCode: string;
  status: "active" | "deactivated" | "completed";

  onStatusToggle: () => void;
};

export default function ProjectActions({
  uniqueCode,
  status,
  onStatusToggle,
}: Props) {
  const isActive = status === "active";
  const isCompleted = status === "completed";

  return (
    <div className="table-actions">
      <Link
        href={`/projects/view/${uniqueCode}`}
        className="view-btn"
        title="View Project"
      >
        <Eye size={18} />
      </Link>

      <Link
        href={`/projects/edit/${uniqueCode}`}
        className="edit-btn"
        title="Edit Project"
      >
        <Pencil size={18} />
      </Link>

      <button
        type="button"
        className={isActive ? "delete-btn" : "view-btn"}
        title={
          isCompleted
            ? "Completed projects can't be activated/deactivated"
            : isActive
              ? "Deactivate Project"
              : "Activate Project"
        }
        onClick={onStatusToggle}
        disabled={isCompleted}
      >
        {isActive ? <CircleOff size={18} /> : <CircleCheck size={18} />}
      </button>
    </div>
  );
}