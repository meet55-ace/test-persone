"use client";

type Props = {
  status: "active" | "inactive";
};

export default function ProjectStatus({ status }: Props) {
  return (
    <span className={`project-status ${status}`}>
      {status === "active" ? "Active" : "Inactive"}
    </span>
  );
}
