"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { SquarePen, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";

import PageHeader from "@/components/common/PageHeader";
import TaskStatus from "@/components/tasks/TaskStatus";
import AssignEmployeeModal from "@/components/tasks/AssignEmployeeModal";
import DeleteTaskModal from "@/components/tasks/DeleteTaskModal";

import useAuth from "@/hooks/useAuth";
import useTask from "@/hooks/useTask";
import { deleteTask } from "@/lib/task";
import { formatDateDMY } from "@/lib/utils";

import type { TaskAssignee } from "@/types/task";

import "@/styles/tasks.css";
import "@/styles/employee-view.css";

export default function ViewTaskPage() {
  const params = useParams<{ uniqueCode: string }>();
  const uniqueCode = params.uniqueCode;
  const router = useRouter();

  const { isAdmin } = useAuth();
  const { task, setTask, loading, error } = useTask(uniqueCode);

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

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
              </p>

              <span className="task-view-code">{task.unique_code}</span>
            </div>
          </div>

          {isAdmin && (
            <div className="task-view-header-actions">
              <Link
                href={`/tasks/edit/${task.unique_code}`}
                className="employee-edit-button"
              >
                <SquarePen size={18} />
                Edit Task
              </Link>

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
              <p>{task.description}</p>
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

          <div className="task-view-section">
            <div className="task-view-assignees-header">
              <h3>
                <Users size={18} />
                Assigned Employees ({assignees.length})
              </h3>

              {isAdmin && (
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
      </div>
    </main>
  );
}
