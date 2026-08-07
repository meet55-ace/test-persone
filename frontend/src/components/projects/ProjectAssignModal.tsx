"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import EmployeeMultiSelect from "@/components/tasks/EmployeeMultiSelect";
import useEmployees from "@/hooks/useEmployees";
import { getProject, getProjectUsers, updateProject } from "@/lib/project";

// import type { ProjectUser } from "@/types/project";
import type { Project } from "@/types/project";

import "@/styles/assign-employee-modal.css";

type Props = {
  open: boolean;
  projectCode: string | null;
  projectName?: string;
  onClose: () => void;
  onSaved: () => void;
};

export default function ProjectAssignModal({
  open,
  projectCode,
  projectName,
  onClose,
  onSaved,
}: Props) {
  const { employees, loading: employeesLoading } = useEmployees();
  const [project, setProject] = useState<Project | null>(null);
  //   const [ setProjectUsers] = useState<ProjectUser[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loadingProject, setLoadingProject] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !projectCode) return;

    setLoadingProject(true);

    Promise.all([
      getProject(projectCode),
      getProjectUsers(projectCode),
    ])
      .then(([proj, users]) => {
        setProject(proj);
        // setProjectUsers(users);

        const codes = [...new Set(users.map((user) => user.employee_code))];

        if (
          proj.owner_code &&
          proj.owner_code.trim().length > 0 &&
          !codes.includes(proj.owner_code)
        ) {
          codes.unshift(proj.owner_code);
        }

        setSelected(codes);
      })
      .catch((error) => {
        console.error("Failed to load project assignment data", error);
        toast.error("Failed to load project assignment data.");
        onClose();
      })
      .finally(() => {
        setLoadingProject(false);
      });
  }, [open, projectCode, onClose]);

  const selectableEmployees = useMemo(
    () => employees,
    [employees],
  );

  if (!open || !projectCode) return null;

  const handleSave = async () => {
    if (!project) return;

    try {
      setSaving(true);

      await updateProject(projectCode, {
        name: project.name ?? project.project_name ?? "",
        description: project.description ?? "",
        owner_code: selected[0] ?? project.owner_code,
        assignee_codes: selected,
        start_date: project.start_date,
        end_date: project.end_date,
      });

      toast.success("Project assignees updated successfully.");
      onSaved();
      onClose();
    } catch (error) {
      console.error("Failed to update project assignees:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update project assignees.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="assign-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="assign-modal-header">
          <div>
            <h2>Assign Employees</h2>
            {projectName && <p>{projectName}</p>}
          </div>

          <button
            type="button"
            className="assign-modal-close"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="assign-modal-body">
          <label className="assign-modal-label">Select employees</label>

          <EmployeeMultiSelect
            employees={selectableEmployees}
            selectedCodes={selected}
            onChange={setSelected}
            loading={employeesLoading || loadingProject}
            placeholder="Choose employees for this project..."
          />
        </div>

        <div className="assign-modal-footer">
          <span>{selected.length} selected</span>

          <div className="assign-modal-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="button"
              className="next-btn"
              onClick={handleSave}
              disabled={saving || loadingProject}
            >
              {saving ? "Saving..." : "Save Assignees"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
