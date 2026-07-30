"use client";

import type { TaskStatus as TaskStatusType } from "@/types/task";

type Props = {
  status: TaskStatusType;
};

const statusLabels: Record<TaskStatusType, string> = {
  open: "Open",
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  closed: "Closed",
};

export default function TaskStatus({ status }: Props) {
  return (
    <span className={`task-status ${status}`}>
      {statusLabels[status] ?? status}
    </span>
  );
}
