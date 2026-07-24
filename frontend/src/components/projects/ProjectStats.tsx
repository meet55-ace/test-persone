"use client";

import { FolderKanban, ClipboardList } from "lucide-react";

import "@/styles/project-stats.css";

type Props = {
  totalProjects: number;
  openTasks: number;
};

export default function ProjectStats({ totalProjects, openTasks }: Props) {
  return (
    <div className="project-stats">
      <div className="project-stat-card">
        <div className="project-stat-icon green">
          <FolderKanban size={20} />
        </div>

        <div>
          <h3>{totalProjects}</h3>

          <p>Total Projects</p>
        </div>
      </div>

      <div className="project-stat-card">
        <div className="project-stat-icon blue">
          <ClipboardList size={20} />
        </div>

        <div>
          <h3>{openTasks}</h3>

          <p>Open Tasks</p>
        </div>
      </div>
    </div>
  );
}
