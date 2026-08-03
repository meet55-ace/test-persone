"use client";

import { useCallback, useEffect, useState } from "react";
import { Funnel, Plus, X } from "lucide-react";
import toast from "react-hot-toast";

import TaskFilters from "./TaskFilters";
import TaskTable from "./TaskTable";
import TaskPagination from "./TaskPagination";
import AssignEmployeeModal from "./AssignEmployeeModal";
import DeleteTaskModal from "./DeleteTaskModal";
import TaskListDrawer from "./TaskListDrawer";
import TaskFormDrawer from "./TaskFormDrawer";
import DeleteTaskListModal from "./DeleteTaskListModal";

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

type Props = {
    projectCode?: string;
    lockProject?: boolean;
};

export default function TaskManager({
    projectCode,
    lockProject = false,
}: Props) {
    const { user, isAdmin } = useAuth();
    const isClient = user?.role === "client";

    if (isClient) {
        return (
            <AllTasksView
                projectCode={projectCode}
                lockProject={lockProject}
                isClient={true}
            />
        );
    }

    return isAdmin ? (
        <AllTasksView
            projectCode={projectCode}
            lockProject={lockProject}
            isClient={false}
        />
    ) : (
        <MyTasksView />
    );
}
type AllTasksProps = {
    projectCode?: string;
    lockProject?: boolean;
    isClient?: boolean;
};

function AllTasksView({
    projectCode,
    lockProject = false,
    isClient = false,
}: AllTasksProps) {
    const {
        tasks,
        setTasks,
        pagination,
        loading,
        filters,
        updateFilters,
        setPage,
    } = useTasks(projectCode, isClient ? "all" : undefined);

    const { projects } = useProjects();

    const [assignModalOpen, setAssignModalOpen] =
        useState(false);

    const [activeTask, setActiveTask] =
        useState<Task | null>(null);

    const [deleteModalOpen, setDeleteModalOpen] =
        useState(false);

    const [taskToDelete, setTaskToDelete] =
        useState<Task | null>(null);

    const [
        deleteTaskListModalOpen,
        setDeleteTaskListModalOpen,
    ] = useState(false);

    const [taskListToDelete, setTaskListToDelete] =
        useState<TaskListItem | null>(null);

    const [
        taskListToDeleteProjectCode,
        setTaskListToDeleteProjectCode,
    ] = useState("");

    const [taskListDeleting, setTaskListDeleting] =
        useState(false);

    const [filtersOpen, setFiltersOpen] =
        useState(false);

    const [taskLists, setTaskLists] = useState<
        (TaskListItem & {
            project_unique_code: string;
            project_name: string;
        })[]
    >([]);

    const [taskListDrawerOpen, setTaskListDrawerOpen] =
        useState(false);

    const [taskListProjectCode, setTaskListProjectCode] =
        useState("");

    const [taskListToEdit, setTaskListToEdit] =
        useState<TaskListItem | null>(null);

    const [taskListSaving, setTaskListSaving] =
        useState(false);

    const [
        taskFormDrawerOpen,
        setTaskFormDrawerOpen,
    ] = useState(false);

    const [
        taskFormDrawerMode,
        setTaskFormDrawerMode,
    ] = useState<"create" | "edit">("create");

    const [
        taskFormDrawerTaskCode,
        setTaskFormDrawerTaskCode,
    ] = useState("");

    const [
        taskFormDrawerProjectCode,
        setTaskFormDrawerProjectCode,
    ] = useState("");

    const [
        taskFormDrawerTaskListCode,
        setTaskFormDrawerTaskListCode,
    ] = useState("");
    // useEffect(() => {
    //     if (projectCode) {
    //         updateFilters({
    //             project_unique_code: projectCode,
    //         });
    //     }
    // }, [projectCode, updateFilters]);

    useEffect(() => {
        const searchParams = new URLSearchParams(
            window.location.search,
        );

        if (searchParams.get("add") === "true") {
            const proj =
                searchParams.get("project") ?? "";

            const list =
                searchParams.get("taskList") ?? "";

            setTaskFormDrawerMode("create");
            setTaskFormDrawerProjectCode(proj);
            setTaskFormDrawerTaskListCode(list);
            setTaskFormDrawerTaskCode("");
            setTaskFormDrawerOpen(true);

            window.history.replaceState(
                {},
                "",
                window.location.pathname,
            );
        } else {
            const editCode =
                searchParams.get("edit");

            if (editCode) {
                setTaskFormDrawerMode("edit");
                setTaskFormDrawerTaskCode(editCode);
                setTaskFormDrawerOpen(true);

                window.history.replaceState(
                    {},
                    "",
                    window.location.pathname,
                );
            }
        }
    }, []);

    const fetchTaskLists = useCallback(
        async () => {
            const selectedProject =
                projectCode ??
                filters.project_unique_code;

            if (!projects.length) {
                setTaskLists([]);
                return;
            }

            try {
                const activeProjects =
                    selectedProject
                        ? projects.filter(
                            (project) =>
                                project.unique_code ===
                                selectedProject,
                        )
                        : projects;

                const lists =
                    await Promise.all(
                        activeProjects.map(
                            async (project) => {
                                const response =
                                    await getTaskLists(
                                        project.unique_code,
                                    );

                                return response.map(
                                    (list) => ({
                                        ...list,
                                        project_unique_code:
                                            project.unique_code,
                                        project_name:
                                            project.project_name ??
                                            project.name ??
                                            "Unnamed Project",
                                    }),
                                );
                            },
                        ),
                    );

                setTaskLists(lists.flat());
            } catch (error) {
                console.error(error);

                setTaskLists([]);
            }
        },
        [
            projectCode,
            filters.project_unique_code,
            projects,
        ],
    );

    useEffect(() => {
        fetchTaskLists();
    }, [fetchTaskLists]);

    const openNewTaskListDrawer = (
        project =
            projectCode ??
            filters.project_unique_code,
    ) => {
        setTaskListProjectCode(project);

        setTaskListToEdit(null);

        setTaskListDrawerOpen(true);
    };
    const handleAssignClick = (task: Task) => {
        setActiveTask(task);
        setAssignModalOpen(true);
    };

    const handleAssigneesSaved = (
        assignees: TaskAssignee[],
    ) => {
        if (!activeTask) return;

        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.unique_code === activeTask.unique_code
                    ? {
                        ...task,
                        assignees,
                        owner_name: assignees[0]?.name,
                        owner_unique_code:
                            assignees[0]?.unique_code,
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
                    (task) =>
                        task.unique_code !==
                        taskToDelete.unique_code,
                ),
            );

            toast.success(
                "Task deleted successfully.",
            );
        } catch (error) {
            console.error(error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to delete task.",
            );
        } finally {
            setDeleteModalOpen(false);
            setTaskToDelete(null);
        }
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

        if (!name.trim()) {
            toast.error(
                "Please enter task list name.",
            );

            return;
        }

        try {
            setTaskListSaving(true);

            if (taskListToEdit) {
                await updateTaskList(
                    projectCode,
                    taskListToEdit.unique_code,
                    {
                        name,
                    },
                );

                toast.success(
                    "Task list updated successfully.",
                );
            } else {
                await createTaskList(
                    projectCode,
                    name,
                );

                toast.success(
                    "Task list created successfully.",
                );
            }

            setTaskListDrawerOpen(false);

            setTaskListToEdit(null);

            await fetchTaskLists();
        } catch (error) {
            console.error(error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to save task list.",
            );
        } finally {
            setTaskListSaving(false);
        }
    };

    const handleDeleteTaskList = (
        projectCode: string,
        taskList: TaskListItem,
    ) => {
        setTaskListToDelete(taskList);

        setTaskListToDeleteProjectCode(
            projectCode,
        );

        setDeleteTaskListModalOpen(true);
    };

    const handleDeleteTaskListConfirm =
        async () => {
            if (
                !taskListToDelete ||
                !taskListToDeleteProjectCode
            ) {
                return;
            }

            try {
                setTaskListDeleting(true);

                await deleteTaskList(
                    taskListToDeleteProjectCode,
                    taskListToDelete.unique_code,
                );

                toast.success(
                    "Task list deleted successfully.",
                );

                setDeleteTaskListModalOpen(false);

                setTaskListToDelete(null);

                setTaskListToDeleteProjectCode("");

                await fetchTaskLists();
            } catch (error) {
                console.error(error);

                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to delete task list.",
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
                        <h1>
                            {projectCode ? "Project Tasks" : "Tasks"}
                        </h1>

                        <button
                            type="button"
                            className="task-view-mode"
                            style={{ textTransform: "capitalize" }}
                        >
                            {projectCode
                                ? "Current Project"
                                : (filters.status === "all" ? "All Tasks" : `${filters.status.replace("_", " ")} Tasks`)}
                        </button>
                    </div>

                    <div className="task-toolbar">
                        {isClient ? (
                            <button
                                type="button"
                                className="task-add-button"
                                onClick={() => {
                                    setTaskFormDrawerMode("create");
                                    setTaskFormDrawerProjectCode(projectCode ?? "");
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
                                        setTaskFormDrawerProjectCode(projectCode ?? "");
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
                            onClick={() =>
                                setFiltersOpen(true)
                            }
                        >
                            <Funnel size={17} />
                        </button>
                    </div>
                </div>

                {filtersOpen && (
                    <button
                        type="button"
                        className="task-filter-backdrop"
                        onClick={() =>
                            setFiltersOpen(false)
                        }
                    />
                )}

                <aside
                    className={`task-filter-drawer${filtersOpen ? " open" : ""
                        }`}
                >
                    <div className="task-filter-drawer-header">
                        <div>
                            <h2>Filters</h2>

                            <span>
                                Refine task list
                            </span>
                        </div>

                        <button
                            type="button"
                            className="task-icon-button"
                            onClick={() =>
                                setFiltersOpen(false)
                            }
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <TaskFilters
                        filters={filters}
                        onChange={updateFilters}
                        projects={projects}
                        disableProject={lockProject}
                    />
                </aside>

                <TaskTable
                    tasks={tasks}
                    taskLists={taskLists}
                    loading={loading}
                    isClient={isClient}
                    onAssignClick={handleAssignClick}
                    onDeleteClick={handleDeleteClick}
                    onAddTaskList={
                        openNewTaskListDrawer
                    }
                    onEditTaskList={
                        handleEditTaskList
                    }
                    onDeleteTaskList={
                        handleDeleteTaskList
                    }
                    onAddTaskClick={(
                        projectCode,
                        taskListCode,
                    ) => {
                        setTaskFormDrawerMode(
                            "create",
                        );

                        setTaskFormDrawerProjectCode(
                            projectCode,
                        );

                        setTaskFormDrawerTaskListCode(
                            taskListCode,
                        );

                        setTaskFormDrawerTaskCode("");

                        setTaskFormDrawerOpen(true);
                    }}
                    onEditTaskClick={(
                        taskCode,
                    ) => {
                        setTaskFormDrawerMode(
                            "edit",
                        );

                        setTaskFormDrawerTaskCode(
                            taskCode,
                        );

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
                    currentAssignees={
                        activeTask?.assignees ?? []
                    }
                    onClose={() =>
                        setAssignModalOpen(false)
                    }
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
                    lockProject={lockProject}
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
                    initialProjectCode={
                        taskFormDrawerProjectCode
                    }
                    initialTaskListCode={
                        taskFormDrawerTaskListCode
                    }
                      lockProject={lockProject}
                    onClose={() =>
                        setTaskFormDrawerOpen(false)
                    }
                    onSaved={() => {
                        updateFilters({});
                        fetchTaskLists();
                    }}
                />

                <DeleteTaskListModal
                    open={deleteTaskListModalOpen}
                    name={
                        taskListToDelete?.name ?? ""
                    }
                    loading={taskListDeleting}
                    onClose={() => {
                        setDeleteTaskListModalOpen(
                            false,
                        );

                        setTaskListToDelete(null);

                        setTaskListToDeleteProjectCode(
                            "",
                        );
                    }}
                    onConfirm={
                        handleDeleteTaskListConfirm
                    }
                />
            </div>
        </main>
    );
}
function MyTasksView() {
    const { tasks, loading } = useMyTasks();

    return (
        <main className="task-page">
            <div className="container-custom">
                <div className="task-compact-header">
                    <div>
                        <h1>My Tasks</h1>

                        <button
                            type="button"
                            className="task-view-mode"
                        >
                            Assigned To Me
                        </button>
                    </div>
                </div>

                {loading && (
                    <div className="task-empty">
                        Loading...
                    </div>
                )}

                {!loading && !tasks.length && (
                    <div className="task-empty">
                        You dont have any tasks assigned yet.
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
                                        <td>{task.task_name}</td>

                                        <td>{task.project_name}</td>

                                        <td>{task.status}</td>

                                        <td>
                                            {formatDateDMY(task.start_date)}
                                        </td>

                                        <td>
                                            {formatDateDMY(task.due_date)}
                                        </td>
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