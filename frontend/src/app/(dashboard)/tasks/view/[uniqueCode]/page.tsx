"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { SquarePen, Trash2, Users, Paperclip } from "lucide-react";
import toast from "react-hot-toast";

import PageHeader from "@/components/common/PageHeader";
import TaskStatus from "@/components/tasks/TaskStatus";
import AssignEmployeeModal from "@/components/tasks/AssignEmployeeModal";
import DeleteTaskModal from "@/components/tasks/DeleteTaskModal";
import TaskFormDrawer from "@/components/tasks/TaskFormDrawer";

import useAuth from "@/hooks/useAuth";
import useTask from "@/hooks/useTask";
import { deleteTask, getTask, uploadTaskFile, deleteTaskFile } from "@/lib/task";
import { formatDateDMY } from "@/lib/utils";
import { api } from "@/lib/api";

import type { TaskAssignee } from "@/types/task";

import "@/styles/tasks.css";
import "@/styles/employee-view.css";

export default function ViewTaskPage() {
  const params = useParams<{ uniqueCode: string }>();
  const uniqueCode = params.uniqueCode;
  const router = useRouter();

  const { isAdmin, user } = useAuth();
  const isPm = user?.role === "pm" || user?.role === "project_manager";
  const isClient = user?.role === "client";
  const { task, setTask, loading, error } = useTask(uniqueCode);

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [taskFormDrawerOpen, setTaskFormDrawerOpen] = useState(false);
  
  const [activeTab, setActiveTab] = useState<"comments" | "documents">("comments");
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  type TaskComment = {
  unique_code: string;
  comment_text: string;
  created_at: string;
  employee_code: string;
  employee_name: string;
};
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [addingComment, setAddingComment] = useState(false);

  const fetchComments = useCallback(async () => {
    try {
      const res = await api<TaskComment[]>(`/tasks/${uniqueCode}/comments`);
      setComments(res);
    } catch (err) {
      console.error("Failed to fetch comments:", err);
    }
  }, [uniqueCode]);

  useEffect(() => {
    if (uniqueCode) {
      fetchComments();
    }
  }, [uniqueCode, fetchComments]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setAddingComment(true);
      await api(`/tasks/${uniqueCode}/comments`, {
        method: "POST",
        body: JSON.stringify({ comment_text: newComment }),
      });
      setNewComment("");
      toast.success("Comment added successfully.");
      await fetchComments();
    } catch (err) {
      console.error("Failed to add comment:", err);
      toast.error(err instanceof Error ? err.message : "Failed to add comment.");
    } finally {
      setAddingComment(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingFile(true);
      await uploadTaskFile(uniqueCode, file);
      toast.success("Document uploaded successfully.");
      
      const updated = await getTask(uniqueCode);
      setTask(updated);
    } catch (err) {
      console.error("Failed to upload document:", err);
      toast.error(err instanceof Error ? err.message : "Failed to upload document.");
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileDelete = async (fileCode: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;

    try {
      await deleteTaskFile(uniqueCode, fileCode);
      toast.success("Document removed successfully.");

      const updated = await getTask(uniqueCode);
      setTask(updated);
    } catch (err) {
      console.error("Failed to delete document:", err);
      toast.error(err instanceof Error ? err.message : "Failed to delete document.");
    }
  };

  const handleTaskSaved = async () => {
    try {
      const updated = await getTask(uniqueCode);
      setTask(updated);
      setTaskFormDrawerOpen(false);
    } catch (err) {
      console.error("Failed to refresh task data:", err);
    }
  };

  const handleAssigneesSaved = (assignees: TaskAssignee[]) => {
    setTask((prev) =>
      prev
        ? {
            ...prev,
            assignees,
            owner_name: assignees[0]?.name,
            owner_unique_code: assignees[0]?.unique_code,
          }
        : prev,
    );
  };

  const handleDeleteConfirm = async () => {
    if (!task) return;

    try {
      setDeleting(true);
      await deleteTask(task.unique_code);

      toast.success("Task deleted successfully.");
      router.push("/tasks");
    } catch (err) {
      console.error("Failed to delete task:", err);

      toast.error(
        err instanceof Error ? err.message : "Failed to delete task.",
      );
      setDeleting(false);
      setDeleteModalOpen(false);
    }
  };

  if (loading) {
    return (
      <main className="task-page">
        <div className="container-custom">
          <div className="task-empty">Loading task...</div>
        </div>
      </main>
    );
  }

  if (error || !task) {
    return (
      <main className="task-page">
        <div className="container-custom">
          <PageHeader
            breadcrumb="Task Management / View"
            title="Task Details"
            subtitle="View task information."
          />

          <div className="task-empty">
            {error ?? "Task not found."}
          </div>
        </div>
      </main>
    );
  }

  const assignees = task.assignees ?? [];

  return (
    <main className="task-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Task Management / View"
          title="Task Details"
          subtitle="View task information and assigned employees."
        />

        <div className="task-view-header-card">
          <div className="task-view-header-left">
            <div className="task-view-icon">
              {task.task_name.charAt(0).toUpperCase()}
            </div>

            <div className="task-view-header-info">
              <div className="task-view-name-row">
                <h1 className="task-view-name">{task.task_name}</h1>
                <TaskStatus status={task.status} />
              </div>

              <p className="task-view-meta">
                {task.project_name}
                {task.task_list_name ? ` / ${task.task_list_name}` : ""}
                {(user?.role === "admin" || user?.role === "pm") &&
                  (task.client_username || task.client_name) && (
                    <span
                      style={{
                        marginLeft: "12px",
                        color: "#0284c7",
                        fontWeight: 600,
                        fontSize: "13px",
                      }}
                    >
                      (Client: @{task.client_username || task.client_name})
                    </span>
                  )}
              </p>

              <span className="task-view-code">
                {task.project_code && task.task_id
                  ? `${task.project_code}-T${task.task_id}`
                  : task.unique_code}
              </span>
            </div>
          </div>

          {(isAdmin || isPm || (isClient && task.client_unique_code === user?.user_code)) && (
            <div className="task-view-header-actions">
              <button
                type="button"
                className="employee-edit-button"
                onClick={() => setTaskFormDrawerOpen(true)}
              >
                <SquarePen size={18} />
                Edit Task
              </button>

              <button
                type="button"
                className="task-view-delete-button"
                onClick={() => setDeleteModalOpen(true)}
              >
                <Trash2 size={18} />
                Delete
              </button>
            </div>
          )}
        </div>

        <div className="task-view-content">
          {task.description && (
            <div className="task-view-section">
              <h3>Description</h3>
              <div
                className="task-description-html"
                dangerouslySetInnerHTML={{ __html: task.description }}
              />
            </div>
          )}

          <div className="task-view-section">
            <h3>Task Information</h3>

            <div className="task-view-grid">
              <div className="task-view-field">
                <label>Start Date</label>
                <p>{formatDateDMY(task.start_date) || "—"}</p>
              </div>

              <div className="task-view-field">
                <label>Due Date</label>
                <p>{formatDateDMY(task.due_date) || "—"}</p>
              </div>

              <div className="task-view-field">
                <label>Priority</label>
                <p className="task-view-priority">{task.priority || "none"}</p>
              </div>

              <div className="task-view-field">
                <label>Progress</label>
                <p>{task.percent_complete ?? 0}%</p>
              </div>
            </div>
          </div>

          {/* Zoho Tabs Container */}
          <div
            className="task-view-tabs-container"
            style={{
              marginTop: "24px",
              background: "#fff",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            <div
              className="task-view-tabs-header"
              style={{
                display: "flex",
                gap: "24px",
                padding: "0 24px",
                borderBottom: "1px solid var(--border)",
                background: "#fafbfc",
              }}
            >
              {(["Comments", "Documents"] as const).map((tabName) => {
                const tabKey = tabName.toLowerCase() as
                  | "comments"
                  | "documents";
                const isActive = activeTab === tabKey;
                const count =
                  tabKey === "documents"
                    ? (task.files?.length ?? 0)
                    : tabKey === "comments"
                      ? comments.length
                      : null;

                return (
                  <button
                    key={tabName}
                    type="button"
                    onClick={() => setActiveTab(tabKey)}
                    style={{
                      padding: "14px 0",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: isActive ? "var(--blue)" : "var(--muted)",
                      borderBottom: isActive
                        ? "2px solid var(--blue)"
                        : "2px solid transparent",
                      background: "none",
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {tabName}
                    {count !== null && count > 0 && (
                      <span
                        style={{
                          fontSize: "12px",
                          background: "#e2e8f0",
                          color: "#475569",
                          padding: "2px 6px",
                          borderRadius: "10px",
                        }}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="task-view-tab-content" style={{ padding: "24px" }}>
              {activeTab === "comments" && (
                <div>
                  <h3
                    style={{
                      margin: "0 0 16px 0",
                      fontSize: "16px",
                      fontWeight: 600,
                    }}
                  >
                    Comments
                  </h3>

                  {/* Comments list */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                      marginBottom: "24px",
                    }}
                  >
                    {comments.length === 0 ? (
                      <p
                        style={{
                          margin: 0,
                          color: "var(--muted)",
                          fontSize: "14px",
                          fontStyle: "italic",
                        }}
                      >
                        No comments added yet.
                      </p>
                    ) : (
                      comments.map((c) => {
                        const initials = c.employee_name
                          ? c.employee_name
                              .split(" ")
                              .map((n: string) => n.charAt(0))
                              .join("")
                              .toUpperCase()
                              .substring(0, 2)
                          : "U";
                        return (
                          <div
                            key={c.unique_code}
                            style={{ display: "flex", gap: "12px" }}
                          >
                            <div
                              style={{
                                width: "36px",
                                height: "36px",
                                borderRadius: "50%",
                                background: "#e2e8f0",
                                color: "#475569",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 600,
                                fontSize: "13px",
                                flexShrink: 0,
                              }}
                            >
                              {initials}
                            </div>
                            <div
                              style={{
                                flex: 1,
                                background: "#f8fafc",
                                padding: "12px 16px",
                                borderRadius: "8px",
                                border: "1px solid var(--border)",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  marginBottom: "4px",
                                }}
                              >
                                <span
                                  style={{
                                    fontWeight: 600,
                                    fontSize: "14px",
                                    color: "#1e293b",
                                  }}
                                >
                                  {c.employee_name}
                                </span>
                                <span
                                  style={{
                                    fontSize: "12px",
                                    color: "var(--muted)",
                                  }}
                                >
                                  {formatDateDMY(c.created_at)}
                                </span>
                              </div>
                              <p
                                style={{
                                  margin: 0,
                                  fontSize: "14px",
                                  color: "#334155",
                                  whiteSpace: "pre-wrap",
                                }}
                              >
                                {c.comment_text}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Add comment form */}
                  <form
                    onSubmit={handleAddComment}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                      borderTop: "1px solid var(--border)",
                      paddingTop: "20px",
                    }}
                  >
                    <textarea
                      placeholder="Add task comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={3}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "6px",
                        border: "1px solid var(--border)",
                        fontSize: "14px",
                        fontFamily: "inherit",
                        resize: "vertical",
                        outline: "none",
                      }}
                      required
                    />
                    <div
                      style={{ display: "flex", justifyContent: "flex-end" }}
                    >
                      <button
                        type="submit"
                        disabled={addingComment}
                        style={{
                          padding: "8px 16px",
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "#fff",
                          background: "var(--blue)",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        {addingComment ? "Adding..." : "Add Comment"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === "documents" && (
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "16px",
                    }}
                  >
                    <h3
                      style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}
                    >
                      Associated Documents
                    </h3>
                    {(isAdmin ||
                      isPm ||
                      user?.role === "client" ||
                      user?.role === "employee" ||
                      user?.user_type === "user") && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingFile}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "6px 12px",
                          fontSize: "13px",
                          fontWeight: 600,
                          color: "#fff",
                          background: "var(--blue)",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        {uploadingFile ? "Uploading..." : "+ Upload Document"}
                      </button>
                    )}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      style={{ display: "none" }}
                    />
                  </div>

                  {!task.files || task.files.length === 0 ? (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "40px 0",
                        border: "2px dashed var(--border)",
                        borderRadius: "6px",
                        background: "#fafbfc",
                      }}
                    >
                      <svg
                        width="64"
                        height="64"
                        viewBox="0 0 64 64"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        style={{ marginBottom: "16px", opacity: 0.6 }}
                      >
                        <rect
                          x="14"
                          y="8"
                          width="36"
                          height="48"
                          rx="4"
                          fill="#e2e8f0"
                          stroke="#cbd5e1"
                          strokeWidth="2"
                        />
                        <path
                          d="M22 20H42M22 28H42M22 36H34"
                          stroke="#94a3b8"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <rect
                          x="22"
                          y="12"
                          width="20"
                          height="4"
                          rx="1"
                          fill="#94a3b8"
                        />
                      </svg>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "15px",
                          color: "var(--muted)",
                          fontWeight: 500,
                        }}
                      >
                        No documents associated
                      </p>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                      }}
                    >
                      {task.files.map((file) => (
                        <div
                          key={file.unique_code}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "12px 16px",
                            border: "1px solid var(--border)",
                            borderRadius: "6px",
                            background: "#f8fafc",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "12px",
                            }}
                          >
                            <Paperclip
                              size={18}
                              style={{ color: "var(--muted)" }}
                            />
                            <div>
                              <a
                                href={file.file_path}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  fontSize: "14px",
                                  fontWeight: 600,
                                  color: "var(--blue)",
                                  textDecoration: "none",
                                }}
                              >
                                {file.file_name}
                              </a>
                              <div
                                style={{
                                  display: "flex",
                                  gap: "8px",
                                  fontSize: "12px",
                                  color: "var(--muted)",
                                  marginTop: "2px",
                                }}
                              >
                                <span>
                                  Uploaded at {formatDateDMY(file.uploaded_at)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {(isAdmin || isPm) && (
                            <button
                              type="button"
                              onClick={() => handleFileDelete(file.unique_code)}
                              style={{
                                padding: "6px",
                                border: "none",
                                background: "none",
                                color: "#ef4444",
                                cursor: "pointer",
                                borderRadius: "4px",
                                transition: "background-color 0.15s ease",
                              }}
                              title="Remove document"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="task-view-section">
            <div className="task-view-assignees-header">
              <h3>
                <Users size={18} />
                Assigned Employees ({assignees.length})
              </h3>

              {(isAdmin || isPm) && (
                <button
                  type="button"
                  className="assignee-change-btn"
                  onClick={() => setAssignModalOpen(true)}
                >
                  Change assignees
                </button>
              )}
            </div>

            {assignees.length === 0 && (
              <p className="task-view-no-assignees">
                No one is assigned to this task yet.
              </p>
            )}

            {assignees.length > 0 && (
              <div className="task-view-assignee-list">
                {assignees.map((assignee) => (
                  <span
                    key={assignee.unique_code}
                    className="task-view-assignee-pill"
                  >
                    {assignee.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <AssignEmployeeModal
          key={task.unique_code}
          open={assignModalOpen}
          taskCode={task.unique_code}
          taskName={task.task_name}
          projectCode={task?.project_unique_code}
          currentAssignees={assignees}
          onClose={() => setAssignModalOpen(false)}
          onSaved={handleAssigneesSaved}
        />

        <DeleteTaskModal
          open={deleteModalOpen}
          task={task}
          loading={deleting}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={handleDeleteConfirm}
        />

        <TaskFormDrawer
          open={taskFormDrawerOpen}
          mode="edit"
          taskCode={task.unique_code}
          onClose={() => setTaskFormDrawerOpen(false)}
          onSaved={handleTaskSaved}
        />
      </div>
    </main>
  );
}
