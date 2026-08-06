"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import useEmployees from "@/hooks/useEmployees";
import EmployeeMultiSelect from "@/components/tasks/EmployeeMultiSelect";
import { getProject, getProjectUsers, createProject, updateProject } from "@/lib/project";

import WYSIWYGEditor from "@/components/common/WYSIWYGEditor";

import "@/styles/employee-drawer.css";
import "@/styles/task-form.css";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  projectCode?: string;
  onClose: () => void;
  onSaved: () => void;
};

export default function ProjectFormDrawer({
  open,
  mode,
  projectCode = "",
  onClose,
  onSaved,
}: Props) {
  const { employees, loading: employeesLoading } = useEmployees();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeCodes, setAssigneeCodes] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingProject, setLoadingProject] = useState(false);
  // const [ setProjectUsersLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (mode === "create") {
      setName("");
      setDescription("");
      setAssigneeCodes([]);
      setStartDate("");
      setEndDate("");
    } else if (mode === "edit" && projectCode) {
      setLoadingProject(true);
      // setProjectUsersLoading(true);

      Promise.all([getProject(projectCode), getProjectUsers(projectCode)])
        .then(([proj, users]) => {
          setName(proj.name || proj.project_name || "");
          setDescription(proj.description || "");
          setStartDate(proj.start_date ? proj.start_date.split("T")[0] : "");
          setEndDate(proj.end_date ? proj.end_date.split("T")[0] : "");

          const codes = users.map((user) => user.employee_code);
          if (proj.owner_code && !codes.includes(proj.owner_code)) {
            codes.unshift(proj.owner_code);
          }

          setAssigneeCodes(codes);
        })
        .catch((err) => {
          console.error("Failed to load project details", err);
          toast.error("Failed to load project details.");
          onClose();
        })
        .finally(() => {
          setLoadingProject(false);
          // setProjectUsersLoading(false);
        });
    }
  }, [open, mode, projectCode, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Project name is required.");
      return;
    }
    if (assigneeCodes.length === 0) {
      toast.error("Please assign at least one employee.");
      return;
    }
    if (!startDate) {
      toast.error("Start date is required.");
      return;
    }
    if (!endDate) {
      toast.error("End date is required.");
      return;
    }

    try {
      setSubmitting(true);
      if (mode === "create") {
        await createProject({
          name: name.trim(),
          description: description.trim(),
          owner_id: assigneeCodes[0],
          assignee_codes: assigneeCodes,
          start_date: startDate,
          end_date: endDate,
        });
        toast.success("Project created successfully!");
      } else {
        await updateProject(projectCode, {
          name: name.trim(),
          description: description.trim(),
          owner_id: assigneeCodes[0],
          assignee_codes: assigneeCodes,
          start_date: startDate,
          end_date: endDate,
        });
        toast.success("Project updated successfully!");
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to save project.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="employee-drawer-backdrop" onClick={onClose}>
      <div
        className="employee-drawer-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="employee-drawer-header">
          <div>
            <h2>{mode === "create" ? "Add Project" : "Edit Project"}</h2>
            <p className="employee-drawer-subtitle">
              {mode === "create"
                ? "Enter project details and assign team members."
                : "Update project details and team assignments."}
            </p>
          </div>
          <button
            type="button"
            className="employee-drawer-close"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X size={20} />
          </button>
        </div>

        {loadingProject ? (
          <div style={{ padding: "30px", textAlign: "center", color: "var(--muted)" }}>
            Loading project details...
          </div>
        ) : (
          <form className="employee-drawer-body" onSubmit={handleSubmit}>
            {/* Project Name */}
            <div className="drawer-form-group">
              <label htmlFor="drawer-project-name">Project Name *</label>
              <input
                id="drawer-project-name"
                type="text"
                className="drawer-text-input"
                placeholder="Enter project name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Description WYSIWYG */}
            <div className="drawer-form-group">
              <label>Description</label>
              <WYSIWYGEditor
                value={description}
                onChange={setDescription}
                placeholder="Enter project description..."
              />
            </div>

            {/* Assign Employee MultiSelect */}
            <div className="drawer-form-group">
              <label>Assign Employees *</label>
              <EmployeeMultiSelect
                employees={employees}
                selectedCodes={assigneeCodes}
                onChange={setAssigneeCodes}
                loading={employeesLoading}
                placeholder="Search & select employees to assign..."
              />
            </div>

            {/* Start Date */}
            <div className="drawer-form-group">
              <label htmlFor="drawer-start-date">Start Date *</label>
              <div className="password-input-wrapper">
                <input
                  id="drawer-start-date"
                  type="date"
                  className="drawer-text-input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  onClick={(e) => {
                    try {
                      e.currentTarget.showPicker();
                    } catch {}
                  }}
                  required
                />
              </div>
            </div>

            {/* End Date */}
            <div className="drawer-form-group">
              <label htmlFor="drawer-end-date">End Date *</label>
              <div className="password-input-wrapper">
                <input
                  id="drawer-end-date"
                  type="date"
                  className="drawer-text-input"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  onClick={(e) => {
                    try {
                      e.currentTarget.showPicker();
                    } catch {}
                  }}
                  required
                />
              </div>
            </div>

            <div className="employee-drawer-footer">
              <button
                type="button"
                className="drawer-btn-cancel"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="drawer-btn-submit"
                disabled={submitting}
              >
                {submitting
                  ? "Saving..."
                  : mode === "create"
                  ? "Create Project"
                  : "Update Project"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
