"use client";

import type { Project } from "@/types/project";

type Props = {
  project: Project | null;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function ProjectDeleteModal({
  project,
  loading = false,
  onClose,
  onConfirm,
}: Props) {
  if (!project) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="delete-modal">
        <h3>Delete Project</h3>

        <p>
          Are you sure you want to delete
          <strong> {project.project_name}</strong>?
        </p>

        <p className="delete-warning">
          This action cannot be undone.
        </p>

        <div className="delete-modal-actions">
          <button
            type="button"
            className="modal-cancel-btn"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="button"
            className="modal-delete-btn"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}