"use client";

type Props = {
  activeTab: "active" | "completed" | "all";
  setActiveTab: React.Dispatch<
    React.SetStateAction<"active" | "completed" | "all">
  >;

  activeCount: number;
  completedCount: number;
  totalCount: number;
};

export default function ProjectTabs({
  activeTab,
  setActiveTab,
  activeCount,
  completedCount,
  totalCount,
}: Props) {
  return (
    <div className="project-tabs">
      <button
        className={
          activeTab === "active" ? "project-tab active" : "project-tab"
        }
        onClick={() => setActiveTab("active")}
      >
        Active Projects ({activeCount})
      </button>

      <button
        className={
          activeTab === "completed" ? "project-tab active" : "project-tab"
        }
        onClick={() => setActiveTab("completed")}
      >
        Completed Projects ({completedCount})
      </button>

      <button
        className={activeTab === "all" ? "project-tab active" : "project-tab"}
        onClick={() => setActiveTab("all")}
      >
        All Projects ({totalCount})
      </button>
    </div>
  );
}
