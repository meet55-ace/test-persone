"use client";

import useEmployees from "@/hooks/useEmployees";
import EmployeeMultiSelect from "@/components/tasks/EmployeeMultiSelect";
import WYSIWYGEditor from "@/components/common/WYSIWYGEditor";

import type { ProjectFormData } from "@/types/project-form";

import "@/styles/project-form.css";
import "@/styles/task-form.css";

type Props = {
  formData: ProjectFormData;

  loading: boolean;

  submitText?: string;

  cancelLink?: string;

  handleChange: (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;

  handleAssigneesChange?: (codes: string[]) => void;
  handleDescriptionChange?: (value: string) => void;

  handleSubmit: (
    event: React.FormEvent<HTMLFormElement>,
  ) => void;
};

export default function ProjectForm({
  formData,
  loading,
  handleChange,
  handleAssigneesChange,
  handleDescriptionChange,
  handleSubmit,
  submitText = "Create Project",
}: Props) {
  const { employees, loading: employeesLoading } = useEmployees();

  const selectedCodes = formData.assignee_codes || (formData.owner_id || formData.owner_code ? [formData.owner_id || formData.owner_code!] : []);

  return (
    <form className="project-form" onSubmit={handleSubmit}>
      <div className="project-form-card">
        <h3>Project Details</h3>

        <div className="form-grid">
          <div className="form-group full-width">
            <label>
              Project Name <span>*</span>
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter project name"
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Description</label>

            <WYSIWYGEditor
              value={formData.description || ""}
              onChange={(val) => {
                if (handleDescriptionChange) {
                  handleDescriptionChange(val);
                }
              }}
              placeholder="Enter project description..."
            />
          </div>

          <div className="form-group full-width">
            <label>
              Assign Employees <span>*</span>
            </label>

            <EmployeeMultiSelect
              employees={employees}
              selectedCodes={selectedCodes}
              onChange={(codes) => {
                if (handleAssigneesChange) {
                  handleAssigneesChange(codes);
                }
              }}
              loading={employeesLoading}
              placeholder="Search & select employees to assign..."
            />
          </div>

          <div className="form-group">
            <label>
              Start Date <span>*</span>
            </label>

            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker();
                } catch {}
              }}
              required
            />
          </div>

          <div className="form-group">
            <label>
              End Date <span>*</span>
            </label>

            <input
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker();
                } catch {}
              }}
              required
            />
          </div>
        </div>

        <div className="project-form-actions">
          <button type="button" className="btn-secondary">
            Cancel
          </button>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : submitText}
          </button>
        </div>
      </div>
    </form>
  );
}
