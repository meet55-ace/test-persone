"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import type { Project } from "@/types/project";
import type { TaskListItem } from "@/lib/taskList";

type Props = {
  open: boolean;
  projects: Project[];
  initialProjectCode?: string;
  taskList?: TaskListItem | null;
  saving?: boolean;
  lockProject?: boolean;
  onClose: () => void;
  onSubmit: (data: { projectCode: string; name: string }) => void;
};

export default function TaskListDrawer({
  open,
  projects,
  initialProjectCode = "",
  taskList,
  saving = false,
  lockProject = false,
  onClose,
  onSubmit,
}: Props) {
  const [projectCode, setProjectCode] = useState(initialProjectCode);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!open) return;

    setProjectCode(initialProjectCode);
    setName(taskList?.name ?? "");
  }, [initialProjectCode, open, taskList]);

  const isEdit = Boolean(taskList);

  return (
    <>
      {open && (
        <button
          type="button"
          className="task-filter-backdrop"
          aria-label="Close task list form"
          onClick={onClose}
        />
      )}

      <aside
        className={`task-list-drawer${open ? " open" : ""}`}
        aria-hidden={!open}
      >
        <div className="task-filter-drawer-header">
          <div>
            <h2>{isEdit ? "Edit Task List" : "New Task List"}</h2>
            <span>{isEdit ? "Update selected list" : "Create under project"}</span>
          </div>

          <button
            type="button"
            className="task-icon-button"
            title="Close"
            aria-label="Close task list form"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form
          className="task-list-form"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit({ projectCode, name: name.trim() });
          }}
        >
          <div className="form-group">
            <label>
              Project <span>*</span>
            </label>

            <select
              value={projectCode}
              onChange={(event) => setProjectCode(event.target.value)}
              disabled={isEdit || lockProject}
              required
            >
              <option value="">Select Project</option>
              {projects.map((project) => (
                <option key={project.unique_code} value={project.unique_code}>
                  {project.project_name || project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>
              Task List <span>*</span>
            </label>

            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter task list name"
              required
            />
          </div>

          <div className="task-list-form-actions">
            <button type="submit" className="task-add-button" disabled={saving}>
              {saving ? "Saving..." : isEdit ? "Update" : "Add"}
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
