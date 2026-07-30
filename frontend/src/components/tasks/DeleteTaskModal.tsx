"use client";

import { TriangleAlert } from "lucide-react";

import type { Task } from "@/types/task";

import "@/styles/delete-employee-modal.css";

type Props = {
  open: boolean;
  task: Task | null;
  loading?: boolean;

  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteTaskModal({
  open,
  task,
  loading = false,
  onClose,
  onConfirm,
}: Props) {
  if (!open || !task) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="delete-modal" onClick={(event) => event.stopPropagation()}>
        <div className="delete-header">
          <div className="delete-icon">
            <TriangleAlert size={30} />
          </div>

          <div>
            <h2>Delete Task</h2>
            <p>This will permanently delete the task. This action cannot be undone.</p>
          </div>
        </div>

        <div className="employee-delete-info">
          <h3>{task.task_name}</h3>
          <p>{task.project_name}</p>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="button"
            className="delete-btnn"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete Task"}
          </button>
        </div>
      </div>
    </div>
  );
}
