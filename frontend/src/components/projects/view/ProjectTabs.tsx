"use client";

type Props = {
  activeTab: "dashboard" | "tasks" | "users" | "documents";

  taskCount: number;
  userCount: number;
  documentCount?: number;

  onTabChange: (
    tab: "dashboard" | "tasks" | "users" | "documents",
  ) => void;
};

export default function ProjectTabs({
  activeTab,
  taskCount,
  userCount,
  documentCount = 0,
  onTabChange,
}: Props) {
  return (
    <div className="project-view-tabs">
      <button
        className={`project-view-tab ${
          activeTab === "dashboard" ? "active" : ""
        }`}
        onClick={() => onTabChange("dashboard")}
      >
        Dashboard
      </button>

      <button
        className={`project-view-tab ${
          activeTab === "tasks" ? "active" : ""
        }`}
        onClick={() => onTabChange("tasks")}
      >
        Tasks
        <span className="tab-count">{taskCount}</span>
      </button>

      <button
        className={`project-view-tab ${
          activeTab === "users" ? "active" : ""
        }`}
        onClick={() => onTabChange("users")}
      >
        Users
        <span className="tab-count">{userCount}</span>
      </button>

      <button
        className={`project-view-tab ${
          activeTab === "documents" ? "active" : ""
        }`}
        onClick={() => onTabChange("documents")}
      >
        Documents
        <span className="tab-count">{documentCount}</span>
      </button>
    </div>
  );
}