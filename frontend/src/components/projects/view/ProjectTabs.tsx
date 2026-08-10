"use client";

type Props = {
  activeTab: "dashboard" | "tasks" | "users" | "clients" | "documents";

  taskCount: number;
  userCount: number;
  clientCount?: number;
  documentCount?: number;
  isClient?: boolean;
  isEmployee?: boolean;

  onTabChange: (
    tab: "dashboard" | "tasks" | "users" | "clients" | "documents",
  ) => void;
};

export default function ProjectTabs({
  activeTab,
  taskCount,
  userCount,
  clientCount = 0,
  documentCount = 0,
  isClient = false,
  isEmployee = false,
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

      {!isClient && (
        <button
          className={`project-view-tab ${
            activeTab === "users" ? "active" : ""
          }`}
          onClick={() => onTabChange("users")}
        >
          Users
          <span className="tab-count">{userCount}</span>
        </button>
      )}

      {!isClient && !isEmployee && (
        <button
          className={`project-view-tab ${
            activeTab === "clients" ? "active" : ""
          }`}
          onClick={() => onTabChange("clients")}
        >
          Clients
          <span className="tab-count">{clientCount}</span>
        </button>
      )}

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