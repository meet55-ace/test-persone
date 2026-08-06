"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import { Eye, Pencil, Trash2, Power } from "lucide-react";
import useAuth from "@/hooks/useAuth";

import type { ProjectStatus } from "@/types/project";
import "@/styles/projects.css";

type Props = {
  uniqueCode: string;
  projectName: string;
  status: ProjectStatus;

  isOpen?: boolean;
  onToggleOpen?: (open: boolean) => void;

  onDelete: () => void;
  onEdit?: () => void;

  onStatusChange: (
    status: ProjectStatus,
  ) => void;
};

export default function ProjectActions({
  uniqueCode,
  projectName,
  status,
  isOpen = false,
  onToggleOpen,
  onDelete,
  onEdit,
  onStatusChange,
}: Props) {
  const { user } = useAuth();
  const isAdmin = user?.user_type === "admin";
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        if (onToggleOpen) onToggleOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onToggleOpen]);

  return (
    <div className="table-actions">
      <Link
        href={`/projects/view/${uniqueCode}`}
        className="view-btn"
        title="View Project"
      >
        <Eye size={18} />
      </Link>

      {isAdmin && (
        <>
          <button
            type="button"
            className="edit-btn"
            title="Edit Project"
            onClick={onEdit}
          >
            <Pencil size={18} />
          </button>

          <button
            type="button"
            className="delete-btn"
            title={`Delete ${projectName}`}
            onClick={onDelete}
          >
            <Trash2 size={18} />
          </button>

          {/* Compact Status Icon Change Menu */}
          <div ref={menuRef} className="project-status-toggle-wrapper">
            <button
              type="button"
              title="Change Project Status"
              onClick={() => onToggleOpen?.(!isOpen)}
              className={`project-status-toggle-btn status-${status}`}
            >
              <Power size={16} />
            </button>

            {isOpen && (
              <div className="project-status-popover">
                {[
                  { key: "active", label: "Active" },
                  { key: "deactivated", label: "Deactivated" },
                  { key: "completed", label: "Completed" }
                ].map((item) => {
                  const isCurrent = status === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        onStatusChange(item.key as ProjectStatus);
                        onToggleOpen?.(false);
                      }}
                      className={`project-status-option ${item.key} ${isCurrent ? "selected" : ""}`}
                    >
                      <span className={`project-status-dot ${item.key}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}