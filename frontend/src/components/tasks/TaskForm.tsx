"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import useEmployees from "@/hooks/useEmployees";
import useProjects from "@/hooks/useProjects";
import {
  createTaskList,
  getTaskLists,
  type TaskListItem,
} from "@/lib/taskList";

import EmployeeMultiSelect from "@/components/tasks/EmployeeMultiSelect";

import type { TaskFormData } from "@/types/task-form";

import "@/styles/add-employee.css";
import "@/styles/employee-form.css";
import "@/styles/task-form.css";

type Props = {
  mode?: "create" | "edit";
  title?: string;
  subtitle?: string;
  projectName?: string;

  formData: TaskFormData;
  loading: boolean;

  handleFieldChange: (
    field: keyof TaskFormData,
    value: string | number,
  ) => void;

  handleAssigneesChange: (codes: string[]) => void;

  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

export default function TaskForm({
  mode = "create",
  title,
  subtitle,
  projectName,
  formData,
  loading,
  handleFieldChange,
  handleAssigneesChange,
  handleSubmit,
}: Props) {
  const router = useRouter();
  const { projects } = useProjects();
  const { employees, loading: employeesLoading } = useEmployees();

  const [taskLists, setTaskLists] = useState<TaskListItem[]>([]);
  const [taskListsLoading, setTaskListsLoading] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddName, setQuickAddName] = useState("");
  const [quickAddSaving, setQuickAddSaving] = useState(false);

  useEffect(() => {
    async function fetchTaskLists() {
      if (!formData.project_code) {
        setTaskLists([]);
        return;
      }

      try {
        setTaskListsLoading(true);

        const lists = await getTaskLists(formData.project_code);

        setTaskLists(Array.isArray(lists) ? lists : []);
      } catch (error) {
        console.error("Failed to fetch task lists:", error);

        setTaskLists([]);
      } finally {
        setTaskListsLoading(false);
      }
    }

    fetchTaskLists();
  }, [formData.project_code]);

  const handleProjectChange = (projectCode: string) => {
    handleFieldChange("project_code", projectCode);
    handleFieldChange("task_list_code", "");
    setQuickAddOpen(false);
    setQuickAddName("");
  };

  const handleQuickAddTaskList = async () => {
    if (!formData.project_code) {
      toast.error("Please select project first.");
      return;
    }

    const name = quickAddName.trim();

    if (!name) {
      toast.error("Please enter task list name.");
      return;
    }

    try {
      setQuickAddSaving(true);

      const taskList = await createTaskList(formData.project_code, name);
      setTaskLists((prev) => [...prev, taskList]);
      handleFieldChange("task_list_code", taskList.unique_code);
      setQuickAddName("");
      setQuickAddOpen(false);
      toast.success("Task list created successfully.");
    } catch (error) {
      console.error("Failed to create task list:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to create task list.",
      );
    } finally {
      setQuickAddSaving(false);
    }
  };

  const formTitle =
    title ?? (mode === "edit" ? "Edit Task" : "Add Task");

  const formSubtitle =
    subtitle ??
    (mode === "edit"
      ? "Update task details, assignees, and progress."
      : "Create a task under any project and assign it to your team.");

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="employee-form-card task-form-card">
        <h2>{formTitle}</h2>
        <p>{formSubtitle}</p>

        <hr className="form-divider" />

        <div className="employee-form-grid">
          <div className="form-group">
            <label>
              Project <span>*</span>
            </label>

            {mode === "edit" ? (
              <input type="text" value={projectName ?? ""} disabled />
            ) : (
              <select
                value={formData.project_code}
                onChange={(event) =>
                  handleProjectChange(event.target.value)
                }
                required
              >
                <option value="">Select Project</option>

                {projects.map((project) => (
                  <option
                    key={project.unique_code}
                    value={project.unique_code}
                  >
                    {project.project_name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="form-group">
            <div className="task-form-label-row">
              <label>Task List</label>

              {mode === "create" && (
                <button
                  type="button"
                  className="task-form-link-button"
                  onClick={() => setQuickAddOpen((prev) => !prev)}
                  disabled={!formData.project_code}
                >
                  Add Task List
                </button>
              )}
            </div>

            <select
              value={formData.task_list_code}
              onChange={(event) =>
                handleFieldChange("task_list_code", event.target.value)
              }
              disabled={!formData.project_code || taskListsLoading}
            >
              <option value="">
                {taskListsLoading ? "Loading..." : "Select Task List"}
              </option>

              {taskLists.map((list) => (
                <option key={list.unique_code} value={list.unique_code}>
                  {list.name}
                </option>
              ))}
            </select>

            {quickAddOpen && (
              <div className="task-list-quick-add">
                <input
                  type="text"
                  value={quickAddName}
                  onChange={(event) => setQuickAddName(event.target.value)}
                  placeholder="New task list name"
                />

                <button
                  type="button"
                  onClick={handleQuickAddTaskList}
                  disabled={quickAddSaving}
                >
                  {quickAddSaving ? "Saving..." : "Add"}
                </button>
              </div>
            )}
          </div>

          <div className="form-group full-width">
            <label>
              Task Name <span>*</span>
            </label>

            <input
              type="text"
              value={formData.task_name}
              onChange={(event) =>
                handleFieldChange("task_name", event.target.value)
              }
              placeholder="Enter task name"
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Description</label>

            <textarea
              value={formData.description}
              onChange={(event) =>
                handleFieldChange("description", event.target.value)
              }
              rows={4}
              placeholder="Enter task description"
            />
          </div>

          <div className="form-group">
            <label>Start Date</label>

            <input
              type="date"
              value={formData.start_date}
              onChange={(event) =>
                handleFieldChange("start_date", event.target.value)
              }
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker();
                } catch {}
              }}
            />
          </div>

          <div className="form-group">
            <label>Due Date</label>

            <input
              type="date"
              value={formData.due_date}
              onChange={(event) =>
                handleFieldChange("due_date", event.target.value)
              }
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker();
                } catch {}
              }}
            />
          </div>

          <div className="form-group">
            <label>Priority</label>

            <select
              value={formData.priority}
              onChange={(event) =>
                handleFieldChange("priority", event.target.value)
              }
            >
              <option value="none">None</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-group">
            <label>Status</label>

            <select
              value={formData.status}
              onChange={(event) =>
                handleFieldChange("status", event.target.value)
              }
            >
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          {mode === "edit" && (
            <div className="form-group">
              <label>Progress (%)</label>

              <input
                type="number"
                min={0}
                max={100}
                value={formData.percent_complete}
                onChange={(event) =>
                  handleFieldChange(
                    "percent_complete",
                    Number(event.target.value),
                  )
                }
              />
            </div>
          )}

          <div className="form-group full-width">
            <label>Assign Employees</label>

            <EmployeeMultiSelect
              employees={employees}
              selectedCodes={formData.assignee_codes}
              onChange={handleAssigneesChange}
              loading={employeesLoading}
              placeholder="Select employees to assign..."
            />
          </div>
        </div>

        <div className="form-footer">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => router.push("/tasks")}
          >
            Cancel
          </button>

          <button type="submit" className="next-btn" disabled={loading}>
            {loading
              ? mode === "edit"
                ? "Saving..."
                : "Creating..."
              : mode === "edit"
                ? "Save Changes"
                : "Create Task"}
          </button>
        </div>
      </div>
    </form>
  );
}
