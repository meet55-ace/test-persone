"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import EmployeeMultiSelect from "@/components/tasks/EmployeeMultiSelect";
import useEmployees from "@/hooks/useEmployees";
import { setTaskAssignees } from "@/lib/task";

import type { TaskAssignee } from "@/types/task";

import "@/styles/employee-form.css";
import "@/styles/assign-employee-modal.css";
import "@/styles/task-form.css";

type Props = {
  open: boolean;
  taskCode: string | null;
  taskName?: string;
  currentAssignees: TaskAssignee[];

  onClose: () => void;
  onSaved: (assignees: TaskAssignee[]) => void;
};

export default function AssignEmployeeModal({
  open,
  taskCode,
  taskName,
  currentAssignees,
  onClose,
  onSaved,
}: Props) {
  const { employees, loading: employeesLoading } = useEmployees();

  const assigneeCodes = useMemo(
    () => currentAssignees.map((assignee) => assignee.unique_code),
    [currentAssignees],
  );

  const [selected, setSelected] = useState<string[]>(assigneeCodes);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    queueMicrotask(() => {
      setSelected((prev) => {
        if (
          prev.length === assigneeCodes.length &&
          prev.every((code, index) => code === assigneeCodes[index])
        ) {
          return prev;
        }

        return assigneeCodes;
      });
    });
  }, [open, assigneeCodes]);

  if (!open || !taskCode) {
    return null;
  }

  const handleSave = async () => {
    try {
      setSaving(true);

      const updated = await setTaskAssignees(taskCode, selected);

      toast.success("Assignees updated successfully.");
      onSaved(updated);
      onClose();
    } catch (error) {
      console.error("Failed to update assignees:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update assignees.",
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

            {taskName && <p>{taskName}</p>}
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
            employees={employees}
            selectedCodes={selected}
            onChange={setSelected}
            loading={employeesLoading}
            placeholder="Choose employees for this task..."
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
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Assignees"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}