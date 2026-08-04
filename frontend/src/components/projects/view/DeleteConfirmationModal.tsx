"use client";

import { AlertTriangle, X } from "lucide-react";

import "@/styles/delete-confirmation-modal.css";

type Props = {
  open: boolean;
  title?: string;
  message?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteConfirmationModal({
  open,
  title = "Delete Document",
  message =
    "Are you sure you want to delete this document? This action cannot be undone.",
  loading = false,
  onCancel,
  onConfirm,
}: Props) {
  if (!open) {
    return null;
  }

  return (
    <div className="documents-delete-modal">
      <div
        className="documents-delete-modal-overlay"
        onClick={loading ? undefined : onCancel}
      />

      <div className="documents-delete-modal-content">
        <button
          type="button"
          className="documents-delete-modal-close"
          onClick={onCancel}
          disabled={loading}
        >
          <X size={18} />
        </button>

        <div className="documents-delete-modal-icon">
          <AlertTriangle size={34} />
        </div>

        <h2>{title}</h2>

        <p>{message}</p>

        <div className="documents-delete-modal-actions">
          <button
            type="button"
            className="documents-delete-cancel-btn"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="button"
            className="documents-delete-confirm-btn"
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