"use client";

export default function ProjectTabs() {
  return (
    <div className="project-view-tabs">
      <button className="project-view-tab active">
        Dashboard
      </button>

      <button className="project-view-tab">
        Tasks
        <span className="tab-count">0</span>
      </button>

      <button className="project-view-tab">
        Users
        <span className="tab-count">0</span>
      </button>

      <button className="project-view-tab">
        Documents
      </button>
    </div>
  );
}