"use client";

import useEmployees from "@/hooks/useEmployees";

import type { ProjectFormData } from "@/types/project-form";

import "@/styles/project-form.css";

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

  handleSubmit: (
    event: React.FormEvent<HTMLFormElement>,
  ) => void;
};

export default function ProjectForm({
  formData,
  loading,
  handleChange,
  handleSubmit,
  submitText = "Create Project",
}: Props) {
  const { employees, loading: employeesLoading } = useEmployees();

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

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={5}
              placeholder="Enter project description"
            />
          </div>

          <div className="form-group">
            <label>
              Project Owner <span>*</span>
            </label>

            <select
              name="owner_id"
              value={formData.owner_id}
              onChange={handleChange}
              required
            >
              <option value="">
                {employeesLoading ? "Loading..." : "Select Owner"}
              </option>

              {employees.map((employee) => (
                <option key={employee.id} value={employee.unique_code}>
                  {employee.first_name} {employee.last_name}
                </option>
              ))}
            </select>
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
