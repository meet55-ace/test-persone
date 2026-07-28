"use client";

type Props = {
  status: "active" | "deactivated" | "completed";
};

const statusLabels: Record<Props["status"], string> = {
  active: "Active",
  deactivated: "Deactivated",
  completed: "Completed",
};

export default function ProjectStatus({ status }: Props) {
  return (
    <span className={`project-status ${status}`}>
      {statusLabels[status]}
    </span>
  );
}