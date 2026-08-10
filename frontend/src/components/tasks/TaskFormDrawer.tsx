"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { X, Paperclip } from "lucide-react";
import toast from "react-hot-toast";

import useEmployees from "@/hooks/useEmployees";
import useProjects from "@/hooks/useProjects";
import useAuth from "@/hooks/useAuth";
import { getTask, createTask, updateTask, uploadTaskFile } from "@/lib/task";
import { createTaskList, getTaskLists, type TaskListItem } from "@/lib/taskList";
import { taskToFormData } from "@/lib/taskFormUtils";
import { getProjectUsers } from "@/lib/project";
import { api } from "@/lib/api";

import WYSIWYGEditor from "@/components/common/WYSIWYGEditor";
import EmployeeMultiSelect from "@/components/tasks/EmployeeMultiSelect";

import type { TaskFormData } from "@/types/task-form";
import type { TaskFile } from "@/types/task";

import "@/styles/task-form.css";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  taskCode?: string; // required in edit mode
  initialProjectCode?: string;
  initialTaskListCode?: string;
  lockProject?: boolean;
  onClose: () => void;
  onSaved: () => void;
};

export default function TaskFormDrawer({
  open,
  mode,
  taskCode = "",
  initialProjectCode = "",
  initialTaskListCode = "",
  onClose,
  onSaved,
  lockProject = false,
}: Props) {
  const { projects } = useProjects();
  const { employees, loading: employeesLoading } = useEmployees();
  const { user } = useAuth();
  const isClient = user?.role === "client";
  const isAdmin = user?.user_type === "admin" || user?.role === "admin";
  const isPm = user?.role === "pm" || user?.role === "project_manager";
  const isEmployee = (user?.user_type === "user" || user?.role === "employee") && !isPm && !isAdmin;

  const [formData, setFormData] = useState<TaskFormData>({
    project_code: "",
    task_list_code: "",
    task_name: "",
    description: "",
    assignee_codes: [],
    start_date: "",
    due_date: "",
    priority: "none",
    status: "open",
    percent_complete: 0,
  });

  const [taskClientCode, setTaskClientCode] = useState<string | undefined>(undefined);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Task Lists
  const [taskLists, setTaskLists] = useState<TaskListItem[]>([]);
  const [taskListsLoading, setTaskListsLoading] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddName, setQuickAddName] = useState("");
  const [quickAddSaving, setQuickAddSaving] = useState(false);

  // File Upload State
  const [files, setFiles] = useState<File[]>([]);
  const [existingFiles, setExistingFiles] = useState<TaskFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset/Initialize form when drawer opens or mode changes
  useEffect(() => {
    if (!open) return;

    setFiles([]);
    setExistingFiles([]);
    setQuickAddOpen(false);
    setQuickAddName("");

    if (mode === "create") {
      setTaskClientCode(undefined);
      setFormData({
        project_code: initialProjectCode,
        task_list_code: initialTaskListCode,
        task_name: "",
        description: "",
        assignee_codes: [],
        start_date: "",
        due_date: "",
        priority: "none",
        status: "open",
        percent_complete: 0,
      });
    } else if (mode === "edit" && taskCode) {
      setLoading(true);
      getTask(taskCode)
        .then((taskData) => {
          setTaskClientCode(taskData.client_unique_code);
          setFormData(taskToFormData(taskData));
          if (taskData.files) {
            setExistingFiles(taskData.files);
          }
        })
        .catch((err) => {
          console.error("Failed to load task details:", err);
          toast.error("Failed to load task details.");
          onClose();
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [open, mode, taskCode, initialProjectCode, initialTaskListCode, onClose]);

  // Fetch task lists dynamically based on selected project
  useEffect(() => {
    async function fetchLists() {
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

    fetchLists();
  }, [formData.project_code]);

  // Filter employees by selected project users if project selected
  const [projectUserCodes, setProjectUserCodes] = useState<Set<string> | null>(null);

  useEffect(() => {
    if (formData.project_code) {
      const proj = projects.find(
        (p) => p.unique_code === formData.project_code || p.project_code === formData.project_code
      );
      const targetCode = proj?.unique_code || formData.project_code;

      getProjectUsers(targetCode)
        .then((res) => {
          if (Array.isArray(res) && res.length > 0) {
            setProjectUserCodes(new Set(res.map((u) => u.employee_code)));
          } else {
            setProjectUserCodes(null);
          }
        })
        .catch((err) => {
          console.error("Failed to load project users for task drawer:", err);
          setProjectUserCodes(null);
        });
    } else {
      setProjectUserCodes(null);
    }
  }, [formData.project_code, projects]);

  const selectableEmployees = useMemo(() => {
    if (!projectUserCodes || projectUserCodes.size === 0) return employees;
    const filtered = employees.filter((emp) => projectUserCodes.has(emp.unique_code));
    return filtered.length > 0 ? filtered : employees;
  }, [employees, projectUserCodes]);

  const handleFieldChange = (
    field: keyof TaskFormData,
    value: string | number,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAssigneesChange = (codes: string[]) => {
    setFormData((prev) => ({ ...prev, assignee_codes: codes }));
  };

  // Quick add task list handler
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

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setFiles((prev) => [...prev, ...droppedFiles]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...selectedFiles]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeNewFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const deleteExistingFile = async (fileCode: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this file?");
    if (!confirmed) return;

    try {
      await api(`/tasks/${taskCode}/files/${fileCode}`, {
        method: "DELETE",
      });
      setExistingFiles((prev) => prev.filter((file) => file.unique_code !== fileCode));
      toast.success("File deleted successfully.");
    } catch (error) {
      console.error("Failed to delete file:", error);
      toast.error("Failed to delete file.");
    }
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.project_code) {
      toast.error("Please select a project.");
      return;
    }
    if (!formData.task_name.trim()) {
      toast.error("Please enter a task name.");
      return;
    }

    try {
      setSaving(true);
      let activeTaskCode = taskCode;

      if (mode === "create") {
        const createRes = await createTask(formData.project_code, {
          task_name: formData.task_name,
          description: formData.description,
          task_list_code: formData.task_list_code || undefined,
          assignee_codes: formData.assignee_codes,
          start_date: formData.start_date || undefined,
          due_date: formData.due_date || undefined,
          priority: formData.priority,
          status: formData.status,
        });
        activeTaskCode = createRes.task.unique_code;
        toast.success("Task created successfully.");
      } else {
        await updateTask(taskCode, {
          task_name: formData.task_name,
          description: formData.description,
          task_list_code: formData.task_list_code || undefined,
          assignee_codes: formData.assignee_codes,
          start_date: formData.start_date || undefined,
          due_date: formData.due_date || undefined,
          priority: formData.priority,
          status: formData.status,
          percent_complete: formData.percent_complete,
        });
        toast.success("Task updated successfully.");
      }

      // Upload files if any
      if (files.length > 0) {
        toast.loading("Uploading files...", { id: "file-upload" });
        for (const file of files) {
          try {
            await uploadTaskFile(activeTaskCode, file);
          } catch (uploadError) {
            console.error(`Failed to upload file ${file.name}:`, uploadError);
            toast.error(`Failed to upload ${file.name}`);
          }
        }
        toast.dismiss("file-upload");
      }

      onSaved();
      onClose();
    } catch (error) {
      console.error("Failed to save task:", error);
      toast.error(error instanceof Error ? error.message : "Failed to save task.");
    } finally {
      setSaving(false);
    }
  };

  const projectObject = projects.find((p) => p.unique_code === formData.project_code);
  const projectName = projectObject?.project_name || projectObject?.name || "";

  return (
    <>
      {open && (
        <button
          type="button"
          className="task-filter-backdrop"
          aria-label="Close task form drawer"
          onClick={onClose}
        />
      )}

      <aside
        className={`task-form-drawer${open ? " open" : ""}`}
        aria-hidden={!open}
      >
        <div className="task-filter-drawer-header">
          <div>
            <h2>{mode === "edit" ? "Edit Task" : "New Task"}</h2>
            <span>{mode === "edit" ? "Update task properties" : "Add task to project"}</span>
          </div>

          <button
            type="button"
            className="task-icon-button"
            title="Close"
            aria-label="Close drawer"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div className="task-empty">Loading task details...</div>
        ) : (
          <form className="task-drawer-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>
                Project <span>*</span>
              </label>
              {mode === "edit" ? (
                <input
                  type="text"
                  value={projectName}
                  disabled
                  className="task-input-disabled"
                />
              ) : (
                <select
                  value={formData.project_code}
                  disabled={lockProject || isEmployee}
                  onChange={(e) => {
                    handleFieldChange("project_code", e.target.value);
                    handleFieldChange("task_list_code", "");
                  }}
                  required
                >
                  <option value="">Select Project</option>
                  {projects.map((project) => (
                    <option key={project.unique_code} value={project.unique_code}>
                      {project.project_name || project.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group">
              <div className="task-form-label-row">
                <label>Task List</label>
                {mode === "create" && !isEmployee && (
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
                onChange={(e) => handleFieldChange("task_list_code", e.target.value)}
                disabled={!formData.project_code || taskListsLoading || isEmployee}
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
                    onChange={(e) => setQuickAddName(e.target.value)}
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

            <div className="form-group">
              <label>
                Task Name <span>*</span>
              </label>
              <input
                type="text"
                value={formData.task_name}
                onChange={(e) => handleFieldChange("task_name", e.target.value)}
                placeholder="Enter task name"
                disabled={isEmployee}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <WYSIWYGEditor
                value={formData.description || ""}
                onChange={(val) => handleFieldChange("description", val)}
                placeholder="Enter task description"
                disabled={isEmployee}
              />
            </div>
            {/* File Upload Section */}
            <div className="task-upload-section">
              <label>Attachments</label>

              <div
                className={`task-dropzone ${dragActive ? "active" : ""}`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={triggerFileInput}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  multiple
                  className="hidden-file-input"
                  style={{ display: "none" }}
                />
                <Paperclip size={24} className="dropzone-icon" />
                <p className="dropzone-text">Drop files or add attachments here...</p>
                <span className="dropzone-subtext">Maximum 30 files</span>
              </div>

              {/* Display new files chosen */}
              {files.length > 0 && (
                <div className="files-list-container">
                  <h4>New Attachments ({files.length})</h4>
                  <div className="files-list">
                    {files.map((file, idx) => (
                      <div key={idx} className="file-list-item">
                        <span className="file-name" title={file.name}>
                          {file.name} ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                        <button
                          type="button"
                          className="file-remove-btn"
                          onClick={() => removeNewFile(idx)}
                          aria-label="Remove new attachment"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Display existing files */}
              {mode === "edit" && existingFiles.length > 0 && (
                <div className="files-list-container">
                  <h4>Uploaded Attachments ({existingFiles.length})</h4>
                  <div className="files-list">
                    {existingFiles.map((file) => (
                      <div key={file.unique_code} className="file-list-item existing">
                        <a
                          href={`http://localhost:5000${file.file_path}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="file-name-link"
                          title={file.file_name}
                        >
                          {file.file_name}
                        </a>
                        {!isEmployee && (
                          <button
                            type="button"
                            className="file-remove-btn"
                            onClick={() => deleteExistingFile(file.unique_code)}
                            aria-label="Delete attachment"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {(!isClient || (isClient && (mode === "create" || taskClientCode === user?.user_code || !taskClientCode))) && (
              <div className="task-info-section">
                <h3 className="section-title">Task Information</h3>

                {/* If the task is pending review and the user is Admin, show a special review panel */}
                {mode === "edit" && formData.status === "pending" && formData.assignee_codes.length === 0 && isAdmin ? (
                  <div style={{ padding: "16px", background: "rgba(21, 180, 239, 0.08)", border: "1px solid rgba(21, 180, 239, 0.2)", borderRadius: "8px", marginBottom: "16px" }}>
                    <p style={{ margin: "0 0 12px 0", fontSize: "13.5px", fontWeight: 600, color: "var(--blue)" }}>
                      This is a Client Task Request pending Admin review.
                    </p>
                    <div className="form-group" style={{ marginBottom: "12px" }}>
                      <label style={{ fontSize: "12px", fontWeight: 700 }}>Review Action</label>
                      <select
                        value={formData.status}
                        onChange={(e) => {
                          const val = e.target.value;
                          handleFieldChange("status", val);
                          // Default to open if approved, or closed if rejected
                        }}
                      >
                        <option value="pending">Keep Pending Admin Review</option>
                        <option value="open">Approve & Assign Employees</option>
                        <option value="closed">Reject Task Request</option>
                      </select>
                    </div>
                  </div>
                ) : null}

                {/* Show assignment inputs only if not rejected */}
                {formData.status !== "closed" && (
                  <>
                    {!isClient && (
                      <div className="form-group">
                        <label>Assign Employees</label>
                        <EmployeeMultiSelect
                          employees={selectableEmployees}
                          selectedCodes={formData.assignee_codes}
                          onChange={handleAssigneesChange}
                          loading={employeesLoading}
                          placeholder="Select employees to assign..."
                          disabled={isEmployee}
                        />
                      </div>
                    )}

                    <div className="form-grid-2">
                      <div className="form-group">
                        <label>Start Date</label>
                        <input
                          type="date"
                          value={formData.start_date}
                          onChange={(e) =>
                            handleFieldChange("start_date", e.target.value)
                          }
                          onClick={(e) => {
                            try {
                              e.currentTarget.showPicker();
                            } catch { }
                          }}
                          disabled={isEmployee}
                        />
                      </div>

                      <div className="form-group">
                        <label>Due Date</label>
                        <input
                          type="date"
                          value={formData.due_date}
                          onChange={(e) =>
                            handleFieldChange("due_date", e.target.value)
                          }
                          onClick={(e) => {
                            try {
                              e.currentTarget.showPicker();
                            } catch { }
                          }}
                          disabled={isEmployee}
                        />
                      </div>
                    </div>

                    <div className="form-grid-2">
                      <div className="form-group">
                        <label>Priority</label>
                        <select
                          value={formData.priority}
                          onChange={(e) =>
                            handleFieldChange("priority", e.target.value)
                          }
                          disabled={isEmployee}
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
                          disabled={
                            mode === "edit" &&
                            formData.status === "pending" &&
                            formData.assignee_codes.length === 0 &&
                            isAdmin
                          }
                          onChange={(e) =>
                            handleFieldChange("status", e.target.value)
                          }
                        >
                          <option value="open">Open (Assigned)</option>
                          <option value="pending">Pending (On Hold / In Review)</option>
                          <option value="in_progress">In Progress</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}



            <div className="task-drawer-footer">
              <button
                type="submit"
                className="task-add-button"
                disabled={saving}
              >
                {saving ? "Saving..." : mode === "edit" ? "Save Changes" : "Create Task"}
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
        )}
      </aside>
    </>
  );
}
