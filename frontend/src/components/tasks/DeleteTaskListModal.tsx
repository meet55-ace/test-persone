"use client";

import { TriangleAlert } from "lucide-react";

import "@/styles/delete-employee-modal.css";

type Props = {
  open: boolean;
  name: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteTaskListModal({
  open,
  name,
  loading = false,
  onClose,
  onConfirm,
}: Props) {
  if (!open) {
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
            <h2>Delete Task List</h2>
            <p>
            Delete task list <strong>&quot;{name}&quot;</strong>? Existing tasks in this
            list may be affected. This action cannot be undone.
          </p>
          </div>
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
            {loading ? "Deleting..." : "Delete List"}
          </button>
        </div>
      </div>
    </div>
  );
}
