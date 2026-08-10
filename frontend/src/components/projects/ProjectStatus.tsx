"use client";

type Props = {
  status: "active" | "deactivated" | "closed";
};

const statusLabels: Record<Props["status"], string> = {
  active: "Active",
  deactivated: "Deactivated",
  closed: "Closed",
};

export default function ProjectStatus({ status }: Props) {
  return (
    <span className={`project-status ${status}`}>
      {statusLabels[status]}
    </span>
  );
}