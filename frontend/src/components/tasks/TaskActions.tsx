"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";

type Props = {
  uniqueCode: string;
  onEdit: () => void;
  onDelete?: () => void;
  showDelete?: boolean;
  showEdit?: boolean;
};

export default function TaskActions({ uniqueCode, onEdit, onDelete, showDelete = true, showEdit = true }: Props) {
  return (
    <div className="table-actions">
      <Link
        href={`/tasks/view/${uniqueCode}`}
        className="view-btn"
        title="View Task"
      >
        <Eye size={18} />
      </Link>

      {showEdit && (
        <button
          type="button"
          className="edit-btn"
          title="Edit Task"
          onClick={onEdit}
          aria-label="Edit Task"
        >
          <Pencil size={18} />
        </button>
      )}

      {showDelete && onDelete && (
        <button
          type="button"
          className="delete-btn"
          title="Delete Task"
          onClick={onDelete}
        >
          <Trash2 size={18} />
        </button>
      )}
    </div>
  );
}
