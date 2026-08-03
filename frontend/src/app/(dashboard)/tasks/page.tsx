"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Funnel, Plus, X } from "lucide-react";
import toast from "react-hot-toast";

import TaskFilters from "@/components/tasks/TaskFilters";
import TaskTable from "@/components/tasks/TaskTable";
import TaskPagination from "@/components/tasks/TaskPagination";
import AssignEmployeeModal from "@/components/tasks/AssignEmployeeModal";
import DeleteTaskModal from "@/components/tasks/DeleteTaskModal";
import TaskListDrawer from "@/components/tasks/TaskListDrawer";
import TaskFormDrawer from "@/components/tasks/TaskFormDrawer";
import DeleteTaskListModal from "@/components/tasks/DeleteTaskListModal";

import useAuth from "@/hooks/useAuth";
import useTasks from "@/hooks/useTasks";
import useProjects from "@/hooks/useProjects";
import useMyTasks from "@/hooks/useMyTasks";

import { deleteTask } from "@/lib/task";
import {
  createTaskList,
  deleteTaskList,
  getTaskLists,
  updateTaskList,
  type TaskListItem,
} from "@/lib/taskList";
import { formatDateDMY } from "@/lib/utils";

import type { Task, TaskAssignee } from "@/types/task";

import "@/styles/tasks.css";

export default function TasksPage() {
  const { user } = useAuth();
  const isClient = user?.role === "client";
  const isAdmin = user?.user_type === "admin";

  if (isClient) {
    return <AllTasksView isClient={true} />;
  }

  return isAdmin ? <AllTasksView isClient={false} /> : <MyTasksView />;
}

function AllTasksView({ isClient = false }: { isClient?: boolean }) {
  const {
    tasks,
    setTasks,
    pagination,
    loading,
    filters,
    updateFilters,
    setPage,
  } = useTasks(isClient ? { status: "all" } : {});

  const { projects } = useProjects();

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [deleteTaskListModalOpen, setDeleteTaskListModalOpen] = useState(false);
  const [taskListToDelete, setTaskListToDelete] = useState<TaskListItem | null>(null);
  const [taskListToDeleteProjectCode, setTaskListToDeleteProjectCode] = useState("");
  const [taskListDeleting, setTaskListDeleting] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [taskLists, setTaskLists] = useState<
    (TaskListItem & {
      project_unique_code: string;
      project_name: string;
    })[]
  >([]);
  const [taskListDrawerOpen, setTaskListDrawerOpen] = useState(false);
  const [taskListProjectCode, setTaskListProjectCode] = useState("");
  const [taskListToEdit, setTaskListToEdit] = useState<TaskListItem | null>(
    null,
  );
  const [taskListSaving, setTaskListSaving] = useState(false);

  const [taskFormDrawerOpen, setTaskFormDrawerOpen] = useState(false);
  const [taskFormDrawerMode, setTaskFormDrawerMode] = useState<"create" | "edit">("create");
  const [taskFormDrawerTaskCode, setTaskFormDrawerTaskCode] = useState("");
  const [taskFormDrawerProjectCode, setTaskFormDrawerProjectCode] = useState("");
  const [taskFormDrawerTaskListCode, setTaskFormDrawerTaskListCode] = useState("");

  // Parse URL query redirects on mount
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get("add") === "true") {
      const proj = searchParams.get("project") ?? "";
      const list = searchParams.get("taskList") ?? "";
      setTaskFormDrawerMode("create");
      setTaskFormDrawerProjectCode(proj);
      setTaskFormDrawerTaskListCode(list);
      setTaskFormDrawerTaskCode("");
      setTaskFormDrawerOpen(true);
      window.history.replaceState({}, "", "/tasks");
    } else {
      const editCode = searchParams.get("edit");
      if (editCode) {
        setTaskFormDrawerMode("edit");
        setTaskFormDrawerTaskCode(editCode);
        setTaskFormDrawerOpen(true);
        window.history.replaceState({}, "", "/tasks");
      }
    }
  }, []);

const fetchTaskLists = useCallback(async () => {
  if (!projects.length) {
    setTaskLists([]);
    return;
  }

  try {
    const activeProjects = filters.project_unique_code
      ? projects.filter(
          (project) => project.unique_code === filters.project_unique_code,
        )
      : projects;

    const listsByProject = await Promise.all(
      activeProjects.map(async (project) => {
        const lists = await getTaskLists(project.unique_code);

        const projectName =
          project.project_name ?? project.name ?? "Unnamed Project";

        return lists.map((list) => ({
          ...list,
          project_unique_code: project.unique_code,
          project_name: projectName,
        }));
      }),
    );

    setTaskLists(listsByProject.flat());
  } catch (error) {
    console.error("Failed to fetch task lists:", error);
    setTaskLists([]);
  }
}, [filters.project_unique_code, projects]);

  useEffect(() => {
    fetchTaskLists();
  }, [fetchTaskLists]);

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

  const openNewTaskListDrawer = (projectCode = filters.project_unique_code) => {
    setTaskListProjectCode(projectCode);
    setTaskListToEdit(null);
    setTaskListDrawerOpen(true);
  };

  const handleEditTaskList = (
    projectCode: string,
    taskList: TaskListItem,
  ) => {
    setTaskListProjectCode(projectCode);
    setTaskListToEdit(taskList);
    setTaskListDrawerOpen(true);
  };

  const handleTaskListSubmit = async ({
    projectCode,
    name,
  }: {
    projectCode: string;
    name: string;
  }) => {
    if (!projectCode) {
      toast.error("Please select a project.");
      return;
    }

    if (!name) {
      toast.error("Please enter task list name.");
      return;
    }

    try {
      setTaskListSaving(true);

      if (taskListToEdit) {
        await updateTaskList(projectCode, taskListToEdit.unique_code, {
          name,
        });
        toast.success("Task list updated successfully.");
      } else {
        await createTaskList(projectCode, name);
        toast.success("Task list created successfully.");
      }

      setTaskListDrawerOpen(false);
      setTaskListToEdit(null);
      await fetchTaskLists();
    } catch (error) {
      console.error("Failed to save task list:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to save task list.",
      );
    } finally {
      setTaskListSaving(false);
    }
  };

  const handleDeleteTaskList = (
    projectCode: string,
    taskList: TaskListItem,
  ) => {
    setTaskListToDeleteProjectCode(projectCode);
    setTaskListToDelete(taskList);
    setDeleteTaskListModalOpen(true);
  };

  const handleDeleteTaskListConfirm = async () => {
    if (!taskListToDelete || !taskListToDeleteProjectCode) return;

    try {
      setTaskListDeleting(true);
      await deleteTaskList(taskListToDeleteProjectCode, taskListToDelete.unique_code);
      toast.success("Task list deleted successfully.");
      setDeleteTaskListModalOpen(false);
      setTaskListToDelete(null);
      setTaskListToDeleteProjectCode("");
      await fetchTaskLists();
    } catch (error) {
      console.error("Failed to delete task list:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete task list.",
      );
    } finally {
      setTaskListDeleting(false);
    }
  };

  return (
    <main className="task-page">
      <div className="container-custom">
        <div className="task-compact-header">
          <div>
            <h1>Tasks</h1>
            <button type="button" className="task-view-mode" style={{ textTransform: "capitalize" }}>
              {filters.status === "all" ? "All Tasks" : `${filters.status.replace("_", " ")} Tasks`}
            </button>
          </div>

          <div className="task-toolbar">
            {isClient ? (
              <button
                type="button"
                className="task-add-button"
                onClick={() => {
                  setTaskFormDrawerMode("create");
                  setTaskFormDrawerProjectCode("");
                  setTaskFormDrawerTaskListCode("");
                  setTaskFormDrawerTaskCode("");
                  setTaskFormDrawerOpen(true);
                }}
              >
                <Plus size={16} />
                <span>Add Task Request</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="task-add-button"
                  onClick={() => {
                    setTaskFormDrawerMode("create");
                    setTaskFormDrawerProjectCode("");
                    setTaskFormDrawerTaskListCode("");
                    setTaskFormDrawerTaskCode("");
                    setTaskFormDrawerOpen(true);
                  }}
                >
                  <Plus size={16} />
                  <span>Add Task</span>
                </button>

                <button
                  type="button"
                  className="task-secondary-icon-button"
                  onClick={() => openNewTaskListDrawer()}
                >
                  <Plus size={15} />
                  <span>Task List</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="task-icon-button"
              title="Filters"
              aria-label="Open task filters"
              onClick={() => setFiltersOpen(true)}
            >
              <Funnel size={17} />
            </button>
          </div>
        </div>

        {filtersOpen && (
          <button
            type="button"
            className="task-filter-backdrop"
            aria-label="Close task filters"
            onClick={() => setFiltersOpen(false)}
          />
        )}

        <aside
          className={`task-filter-drawer${filtersOpen ? " open" : ""}`}
          aria-hidden={!filtersOpen}
        >
          <div className="task-filter-drawer-header">
            <div>
              <h2>Filters</h2>
              <span>Refine task list</span>
            </div>

            <button
              type="button"
              className="task-icon-button"
              title="Close filters"
              aria-label="Close task filters"
              onClick={() => setFiltersOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <TaskFilters
            filters={filters}
            onChange={updateFilters}
            projects={projects}
          />
        </aside>

        <TaskTable
          tasks={tasks}
          taskLists={taskLists}
          loading={loading}
          isClient={isClient}
          onAssignClick={handleAssignClick}
          onDeleteClick={handleDeleteClick}
          onAddTaskList={openNewTaskListDrawer}
          onEditTaskList={handleEditTaskList}
          onDeleteTaskList={handleDeleteTaskList}
          onAddTaskClick={(projectCode, taskListCode) => {
            setTaskFormDrawerMode("create");
            setTaskFormDrawerProjectCode(projectCode);
            setTaskFormDrawerTaskListCode(taskListCode);
            setTaskFormDrawerTaskCode("");
            setTaskFormDrawerOpen(true);
          }}
          onEditTaskClick={(taskCode) => {
            setTaskFormDrawerMode("edit");
            setTaskFormDrawerTaskCode(taskCode);
            setTaskFormDrawerOpen(true);
          }}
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

        <TaskListDrawer
          open={taskListDrawerOpen}
          projects={projects}
          initialProjectCode={taskListProjectCode}
          taskList={taskListToEdit}
          saving={taskListSaving}
          onClose={() => {
            setTaskListDrawerOpen(false);
            setTaskListToEdit(null);
          }}
          onSubmit={handleTaskListSubmit}
        />

        <TaskFormDrawer
          open={taskFormDrawerOpen}
          mode={taskFormDrawerMode}
          taskCode={taskFormDrawerTaskCode}
          initialProjectCode={taskFormDrawerProjectCode}
          initialTaskListCode={taskFormDrawerTaskListCode}
          onClose={() => setTaskFormDrawerOpen(false)}
          onSaved={() => {
            updateFilters({});
            fetchTaskLists();
          }}
        />

        <DeleteTaskListModal
          open={deleteTaskListModalOpen}
          name={taskListToDelete?.name ?? ""}
          loading={taskListDeleting}
          onClose={() => {
            setDeleteTaskListModalOpen(false);
            setTaskListToDelete(null);
            setTaskListToDeleteProjectCode("");
          }}
          onConfirm={handleDeleteTaskListConfirm}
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
        <div className="task-compact-header">
          <div>
            <h1>My Tasks</h1>
            <button type="button" className="task-view-mode">
              Assigned To Me
            </button>
          </div>
        </div>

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
