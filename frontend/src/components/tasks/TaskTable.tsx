"use client";

import Link from "next/link";

import AssigneeCell from "./AssigneeCell";
import TaskStatus from "./TaskStatus";
import TaskActions from "./TaskActions";

import { formatDateDMY } from "@/lib/utils";

import type { Task } from "@/types/task";

type Props = {
  tasks: Task[];
  loading?: boolean;
  rowOffset: number;
  onAssignClick: (task: Task) => void;
  onDeleteClick: (task: Task) => void;
};

export default function TaskTable({
  tasks,
  loading = false,
  rowOffset,
  onAssignClick,
  onDeleteClick,
}: Props) {
  if (loading) {
    return <div className="task-empty">Loading...</div>;
  }

  if (!tasks.length) {
    return <div className="task-empty">No tasks found.</div>;
  }

  return (
    <div className="task-table-wrapper">
      <table className="task-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Task Name</th>
            <th>Project</th>
            <th>Assigned Employee</th>
            <th>Status</th>
            <th>Start Date</th>
            <th>Due Date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {tasks.map((task, index) => (
            <tr key={task.unique_code}>
              <td>
                <span className="task-row-id">
                  #{rowOffset + index + 1}
                </span>
              </td>

              <td>
                <div className="task-name-cell">
                  <Link
                    href={`/tasks/view/${task.unique_code}`}
                    className="task-name-link"
                  >
                    {task.task_name}
                  </Link>

                  {task.task_list_name && (
                    <span>{task.task_list_name}</span>
                  )}
                </div>
              </td>

              <td>
                <Link
                  href={`/projects/view/${task.project_unique_code}`}
                  className="task-project-link"
                >
                  {task.project_name}
                </Link>
              </td>

              <td>
                <AssigneeCell
                  assignees={task.assignees}
                  ownerName={task.owner_name}
                  onClick={() => onAssignClick(task)}
                />
              </td>

              <td>
                <TaskStatus status={task.status} />
              </td>

              <td>{formatDateDMY(task.start_date)}</td>

              <td>{formatDateDMY(task.due_date)}</td>

              <td>
                <TaskActions
                  uniqueCode={task.unique_code}
                  onDelete={() => onDeleteClick(task)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
