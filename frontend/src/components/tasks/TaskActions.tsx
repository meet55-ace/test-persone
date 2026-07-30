"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";

type Props = {
  uniqueCode: string;
  onDelete: () => void;
};

export default function TaskActions({ uniqueCode, onDelete }: Props) {
  return (
    <div className="table-actions">
      <Link
        href={`/tasks/view/${uniqueCode}`}
        className="view-btn"
        title="View Task"
      >
        <Eye size={18} />
      </Link>

      <Link
        href={`/tasks/edit/${uniqueCode}`}
        className="edit-btn"
        title="Edit Task"
      >
        <Pencil size={18} />
      </Link>

      <button
        type="button"
        className="delete-btn"
        title="Delete Task"
        onClick={onDelete}
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
}
