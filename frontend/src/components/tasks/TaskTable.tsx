"use client";

import { Fragment } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";

import AssigneeCell from "./AssigneeCell";
import TaskStatus from "./TaskStatus";
import TaskActions from "./TaskActions";

import { formatDateDMY } from "@/lib/utils";

import type { Task, TaskStatus as TaskStatusType } from "@/types/task";
import type { TaskListItem } from "@/lib/taskList";

type Props = {
  tasks: Task[];
  taskLists?: (TaskListItem & {
    project_unique_code: string;
    project_name: string;
  })[];

  loading?: boolean;
  isClient?: boolean;
  isEmployee?: boolean;
  currentUserCode?: string;
  userRole?: string;

  showProjectColumn?: boolean;

  onAssignClick: (task: Task) => void;
  onDeleteClick: (task: Task) => void;

  onAddTaskList: (projectCode?: string) => void;

  onEditTaskList: (
    projectCode: string,
    taskList: TaskListItem
  ) => void;

  onDeleteTaskList: (
    projectCode: string,
    taskList: TaskListItem
  ) => void;

  onAddTaskClick: (
    projectCode: string,
    taskListCode: string
  ) => void;

  onEditTaskClick: (taskCode: string) => void;
  onStatusChange?: (taskCode: string, newStatus: TaskStatusType) => void;
};

export default function TaskTable({
  tasks,
  taskLists = [],
  loading = false,

  isClient = false,
  isEmployee = false,
  currentUserCode,
  userRole: _userRole,

  showProjectColumn = true,

  onAssignClick,
  onDeleteClick,
  onAddTaskList,
  onEditTaskList,
  onDeleteTaskList,
  onAddTaskClick,
  onEditTaskClick,
  onStatusChange,
}: Props) {
  if (loading) {
    return <div className="task-empty">Loading...</div>;
  }

  if (!tasks.length && !taskLists.length) {
    return <div className="task-empty">No tasks found.</div>;
  }

  const groupedTasks = tasks.reduce<
    {
      key: string;
      name: string;
      projectName: string;
      items: Task[];
    }[]
  >((groups, task) => {
    const key = `${task.project_unique_code}:${task.task_list_unique_code || "unlisted"}`;
    const existingGroup = groups.find((group) => group.key === key);

    if (existingGroup) {
      existingGroup.items.push(task);
      return groups;
    }

    groups.push({
      key,
      name: task.task_list_name || "No Task List",
      projectName: task.project_name,
      items: [task],
    });

    return groups;
  }, []);

  taskLists.forEach((list) => {
    const key = `${list.project_unique_code}:${list.unique_code}`;
    const existingGroup = groupedTasks.find((group) => group.key === key);

    if (existingGroup) {
      existingGroup.name = list.name;
      existingGroup.projectName = list.project_name;
      return;
    }

    groupedTasks.push({
      key,
      name: list.name,
      projectName: list.project_name,
      items: [],
    });
  });

  return (
    <div className="task-table-wrapper">
      <table className="task-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Task Name</th>
            {showProjectColumn && <th>Project</th>}
            <th>Owner</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Start Date</th>
            <th>Due Date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {groupedTasks.map((group) => {
            const firstTask = group.items[0];
            const list = taskLists.find(
              (item) =>
                `${item.project_unique_code}:${item.unique_code}` === group.key,
            );
            const projectCode =
              list?.project_unique_code || firstTask?.project_unique_code || "";
            const taskListCode =
              list?.unique_code || firstTask?.task_list_unique_code || "";

            return (
              <Fragment key={group.key}>
                <tr className="task-list-row">
                  <td />
                  <td>
                    <div className="task-list-heading">
                      <span className="task-list-name">
                        {group.name} ({group.items.length})
                      </span>

                      {list && !isClient && !isEmployee && (
                        <div className="task-list-actions">
                          <button
                            type="button"
                            title="Edit task list"
                            aria-label="Edit task list"
                            onClick={() => onEditTaskList(projectCode, list)}
                          >
                            <Pencil size={13} />
                          </button>

                          <button
                            type="button"
                            title="Delete task list"
                            aria-label="Delete task list"
                            onClick={() => onDeleteTaskList(projectCode, list)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                  {showProjectColumn && <td>{group.projectName}</td>}
                  <td />
                  <td />
                  <td />
                  <td />
                  <td />
                  <td/>
                </tr>

                {!isEmployee && (
                  <tr className="task-list-quick-row">
                    <td />
                    <td colSpan={7}>
                      <button
                        type="button"
                        onClick={() =>
                          onAddTaskClick(projectCode, taskListCode)
                        }
                      >
                        <Plus size={13} />
                        Add Task
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddTaskList(projectCode)}
                      >
                        <Plus size={13} />
                        Add Task List
                      </button>
                    </td>
                  </tr>
                )}

                {group.items.map((task) => (
                  <tr key={task.unique_code} className="task-item-row">
                    <td>
                      <span className="task-row-id">
                        {task.project_code && task.task_id
                          ? `${task.project_code}-T${task.task_id}`
                          : task.unique_code}
                      </span>
                    </td>

                    <td>
                      <Link
                        href={`/tasks/view/${task.unique_code}`}
                        className="task-name-link"
                      >
                        {task.task_name}
                      </Link>
                      {!isClient &&
                        !isEmployee &&
                        (task.client_username || task.client_name) && (
                          <span className="task-client-badge">
                            Client: @{task.client_username || task.client_name}
                          </span>
                        )}
                    </td>

                    {showProjectColumn && (
                      <td>
                        <Link
                          href={`/projects/view/${task.project_unique_code}`}
                          className="task-project-link"
                        >
                          {task.project_name}
                        </Link>
                      </td>
                    )}

                    <td>
                      <AssigneeCell
                        assignees={
                          isClient
                            ? (task.assignees && task.assignees.length > 0) ||
                              task.owner_name
                              ? [{ unique_code: "dev", name: "Dev" }]
                              : []
                            : task.assignees
                        }
                        ownerName={
                          isClient
                            ? task.owner_name
                              ? "Dev"
                              : "—"
                            : task.owner_name
                        }
                        onClick={
                          isClient ? undefined : () => onAssignClick(task)
                        }
                      />
                    </td>

                    <td>
                      {!isClient && (!isEmployee || task.assignees?.some(a => a.unique_code === currentUserCode)) ? (
                        <select
                          value={task.status}
                          className={`task-status ${task.status}`}
                          style={{
                            border: "none",
                            cursor: "pointer",
                            outline: "none",
                            fontFamily: "inherit",
                            fontWeight: 600,
                            paddingRight: "8px",
                            WebkitAppearance: "menulist",
                            MozAppearance: "menulist",
                          }}
                          onChange={(e) => onStatusChange?.(task.unique_code, e.target.value as TaskStatusType)}
                        >
                          <option value="open">Open</option>
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="closed">Closed</option>
                        </select>
                      ) : (
                        <TaskStatus status={task.status} />
                      )}
                    </td>
                    <td>
                      <span className={`task-priority task-priority-${task.priority}`}>
                        {task.priority}
                      </span>
                    </td>

                    <td>{formatDateDMY(task.start_date)}</td>

                    <td>{formatDateDMY(task.due_date)}</td>

                    <td>
                      {!isClient || task.client_unique_code === currentUserCode || task.status === "pending" ? (
                        <TaskActions
                          uniqueCode={task.unique_code}
                          onEdit={() => onEditTaskClick(task.unique_code)}
                          onDelete={() => onDeleteClick(task)}
                          showDelete={!isEmployee}
                          showEdit={!isEmployee}
                        />
                      ) : (
                        <span
                          className="task-locked-label"
                          style={{ fontSize: "11.5px", color: "#9aa" }}
                        >
                          Locked
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
