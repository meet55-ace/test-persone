"use client";

import { useEffect, useState } from "react";

import toast from "react-hot-toast";

import { getProjectDashboard, getProjectTasks } from "@/lib/project";

import ProjectTaskChart from "./ProjectTaskChart";
import ProjectOverdueTasks from "./ProjectOverdueTasks";
import ProjectTeamStats from "./ProjectTeamStats";
import ProjectActiveTasks from "./ProjectActiveTasks";

import type {
  ActiveTask,
  ProjectDashboard as ProjectDashboardType,
} from "@/types/project-dashboard";

type Props = {
  uniqueCode: string;
};

export default function ProjectDashboard({ uniqueCode }: Props) {
  const [dashboard, setDashboard] = useState<ProjectDashboardType | null>(null);

  const [activeTasks, setActiveTasks] = useState<ActiveTask[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const [dashboardResponse, activeTasksResponse] = await Promise.all([
          getProjectDashboard(uniqueCode),
          getProjectTasks(uniqueCode, "open"),
        ]);

        setDashboard(dashboardResponse);

        setActiveTasks(activeTasksResponse);
      } catch (error) {
        console.error(error);

        toast.error("Failed to load project dashboard.");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [uniqueCode]);

  if (loading) {
    return (
      <section className="project-dashboard">Loading dashboard...</section>
    );
  }

  if (!dashboard) {
    return (
      <section className="project-dashboard">No dashboard data found.</section>
    );
  }

  return (
    <section className="project-dashboard">
      <ProjectTaskChart taskStatus={dashboard.task_status} />

      <ProjectOverdueTasks overdue={dashboard.overdue_work_items} />

      <ProjectTeamStats members={dashboard.team_status} />

      <ProjectActiveTasks tasks={activeTasks} />
    </section>
  );
}
