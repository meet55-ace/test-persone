"use client";

type Props = {
  status: "active" | "deactivated";
};

export default function ProjectStatus({ status }: Props) {
  return (
    <span className={`project-status ${status}`}>
      {status === "active" ? "Active" : "Deactivated"}
    </span>
  );
}
