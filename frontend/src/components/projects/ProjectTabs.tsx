"use client";

type Props = {
  activeTab: "active" | "closed" | "all";
  setActiveTab: React.Dispatch<
    React.SetStateAction<"active" | "closed" | "all">
  >;

  activeCount: number;
  closedCount: number;
  totalCount: number;
};

export default function ProjectTabs({
  activeTab,
  setActiveTab,
  activeCount,
  closedCount,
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
          activeTab === "closed" ? "project-tab active" : "project-tab"
        }
        onClick={() => setActiveTab("closed")}
      >
        Closed Projects ({closedCount})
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
