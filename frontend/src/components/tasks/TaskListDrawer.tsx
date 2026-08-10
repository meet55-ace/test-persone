"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import type { TaskListItem } from "@/lib/taskList";

type Props = {
  open: boolean;
  initialProjectCode?: string;
  initialProjectName?: string;
  taskList?: TaskListItem | null;
  saving?: boolean;
  lockProject?: boolean;
  onClose: () => void;
  onSubmit: (data: {
    projectCode: string;
    name: string;
  }) => void | Promise<void>;
};

export default function TaskListDrawer({
  open,
  initialProjectCode = "",
  initialProjectName = "",
  taskList,
  saving = false,
  lockProject = false,
  onClose,
  onSubmit,
}: Props) {
  const [projectCode, setProjectCode] = useState(
    initialProjectCode,
  );

  const [name, setName] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    setProjectCode(initialProjectCode);
    setName(taskList?.name ?? "");
  }, [
    open,
    initialProjectCode,
    taskList,
  ]);

  const isEdit = Boolean(taskList);

  const displayProjectName =
    initialProjectName || projectCode || "Project";

  return (
    <>
      {/* Overlay */}
      {open && (
        <button
          type="button"
          className="task-filter-backdrop"
          aria-label="Close task list drawer"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <aside
        className={`task-list-drawer${open ? " open" : ""}`}
        aria-hidden={!open}
      >
        {/* Header */}
        <div className="task-filter-drawer-header">
          <div>
            <h2>
              {isEdit
                ? "Edit Task List"
                : "New Task List"}
            </h2>

            <span>
              {isEdit
                ? "Update selected list"
                : "Create under project"}
            </span>
          </div>

          <button
            type="button"
            className="task-icon-button"
            title="Close"
            aria-label="Close task list form"
            onClick={onClose}
            disabled={saving}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form
          className="task-list-form"
          onSubmit={async (event) => {
            event.preventDefault();

            await onSubmit({
              projectCode,
              name: name.trim(),
            });
          }}
        >
          {/* Project */}
          <div className="form-group">
            <label htmlFor="task-list-project">
              Project <span>*</span>
            </label>

            {lockProject ? (
              <input
                id="task-list-project"
                type="text"
                value={displayProjectName}
                readOnly
                disabled
              />
            ) : (
              <input
                id="task-list-project"
                type="text"
                value={displayProjectName}
                readOnly
                disabled
              />
            )}
          </div>

          {/* Task List Name */}
          <div className="form-group">
            <label htmlFor="task-list-name">
              Task List <span>*</span>
            </label>

            <input
              id="task-list-name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="Enter task list name"
              disabled={saving}
              autoFocus={open}
              required
            />
          </div>

          {/* Actions */}
          <div className="task-list-form-actions">
            <button
              type="submit"
              className="task-add-button"
              disabled={
                saving ||
                !projectCode ||
                !name.trim()
              }
            >
              {saving
                ? "Saving..."
                : isEdit
                  ? "Update"
                  : "Add"}
            </button>

            <button
              type="button"
              className="task-secondary-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      </aside>
    </>
  );
}