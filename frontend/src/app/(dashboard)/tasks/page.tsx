"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";

import PageHeader from "@/components/common/PageHeader";
import TaskFilters from "@/components/tasks/TaskFilters";
import TaskTable from "@/components/tasks/TaskTable";
import TaskPagination from "@/components/tasks/TaskPagination";
import AssignEmployeeModal from "@/components/tasks/AssignEmployeeModal";
import DeleteTaskModal from "@/components/tasks/DeleteTaskModal";

import useAuth from "@/hooks/useAuth";
import useTasks from "@/hooks/useTasks";
import useProjects from "@/hooks/useProjects";
import useMyTasks from "@/hooks/useMyTasks";

import { deleteTask } from "@/lib/task";
import { formatDateDMY } from "@/lib/utils";

import type { Task, TaskAssignee } from "@/types/task";

import "@/styles/tasks.css";

export default function TasksPage() {
  const { isAdmin } = useAuth();

  return isAdmin ? <AllTasksView /> : <MyTasksView />;
}

function AllTasksView() {
  const {
    tasks,
    setTasks,
    pagination,
    loading,
    filters,
    updateFilters,
    setPage,
  } = useTasks();

  const { projects } = useProjects();

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const handleAssignClick = (task: Task) => {
    setActiveTask(task);
    setAssignModalOpen(true);
  };

  const handleAssigneesSaved = (assignees: TaskAssignee[]) => {
    if (!activeTask) return;

    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.unique_code === activeTask.unique_code
          ? {
              ...task,
              assignees,
              owner_name: assignees[0]?.name,
              owner_unique_code: assignees[0]?.unique_code,
            }
          : task,
      ),
    );
  };

  const handleDeleteClick = (task: Task) => {
    setTaskToDelete(task);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return;

    try {
      await deleteTask(taskToDelete.unique_code);

      setTasks((previousTasks) =>
        previousTasks.filter(
          (task) => task.unique_code !== taskToDelete.unique_code,
        ),
      );

      toast.success("Task deleted successfully.");
    } catch (error) {
      console.error("Failed to delete task:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to delete task.",
      );
    } finally {
      setDeleteModalOpen(false);
      setTaskToDelete(null);
    }
  };

  const rowOffset = (pagination.page - 1) * pagination.limit;

  return (
    <main className="task-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Task Management"
          title="Tasks"
          subtitle="All tasks across every project, in one place."
          buttonText="New Task"
          buttonLink="/tasks/add"
          showButton
        />

        <TaskFilters
          filters={filters}
          onChange={updateFilters}
          projects={projects}
        />

        <TaskTable
          tasks={tasks}
          loading={loading}
          rowOffset={rowOffset}
          onAssignClick={handleAssignClick}
          onDeleteClick={handleDeleteClick}
        />

        <TaskPagination
          pagination={pagination}
          currentCount={tasks.length}
          onPageChange={setPage}
        />

        <AssignEmployeeModal
          key={activeTask?.unique_code ?? "none"}
          open={assignModalOpen}
          taskCode={activeTask?.unique_code ?? null}
          taskName={activeTask?.task_name}
          currentAssignees={activeTask?.assignees ?? []}
          onClose={() => setAssignModalOpen(false)}
          onSaved={handleAssigneesSaved}
        />

        <DeleteTaskModal
          open={deleteModalOpen}
          task={taskToDelete}
          onClose={() => {
            setDeleteModalOpen(false);
            setTaskToDelete(null);
          }}
          onConfirm={handleDeleteConfirm}
        />
      </div>
    </main>
  );
}

// Non-admin employees only see their own assigned tasks (backend /tasks is admin-only)
function MyTasksView() {
  const { tasks, loading } = useMyTasks();

  return (
    <main className="task-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Task Management"
          title="My Tasks"
          subtitle="Tasks assigned to you across all your projects."
        />

        {loading && <div className="task-empty">Loading...</div>}

        {!loading && !tasks.length && (
          <div className="task-empty">
            You don&apos;t have any tasks assigned yet.
          </div>
        )}

        {!loading && tasks.length > 0 && (
          <div className="task-table-wrapper">
            <table className="task-table">
              <thead>
                <tr>
                  <th>Task Name</th>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>Due Date</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map((task) => (
                  <tr key={task.unique_code}>
                    <td>
                      <Link
                        href={`/tasks/view/${task.unique_code}`}
                        className="task-name-link"
                      >
                        {task.task_name}
                      </Link>
                    </td>

                    <td>{task.project_name}</td>
                    <td>{task.status}</td>
                    <td>{formatDateDMY(task.start_date)}</td>
                    <td>{formatDateDMY(task.due_date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
