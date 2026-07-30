"use client";

import ProjectTaskChart from "./ProjectTaskChart";
import ProjectOverdueTasks from "./ProjectOverdueTasks";
import ProjectTeamStats from "./ProjectTeamStats";
import ProjectActiveTasks from "./ProjectActiveTasks";

export default function ProjectDashboard() {
  return (
    <section className="project-dashboard">
      <ProjectTaskChart />

      <ProjectOverdueTasks />

      <ProjectTeamStats />

      <ProjectActiveTasks />
    </section>
  );
}