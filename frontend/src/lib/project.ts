import { api } from "./api";

import type { ActiveTask, ProjectDashboard } from "@/types/project-dashboard";

import type { Project, ProjectStatus } from "@/types/project";

type ProjectPayload = {
  name: string;
  description: string;
  owner_code: string;
  start_date: string;
  end_date: string;
};

export async function getProjects() {
  return api<Project[]>("/projects", {
    method: "GET",
  });
}

export async function getProject(uniqueCode: string) {
  return api<Project>(`/projects/${uniqueCode}`, {
    method: "GET",
  });
}

export async function addProject(data: ProjectPayload) {
  return api("/projects", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateProject(uniqueCode: string, data: ProjectPayload) {
  return api(`/projects/${uniqueCode}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function updateProjectStatus(
  uniqueCode: string,
  status: ProjectStatus,
) {
  return api(`/projects/${uniqueCode}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      status,
    }),
  });
}

export async function deleteProject(uniqueCode: string) {
  return api(`/projects/${uniqueCode}`, {
    method: "DELETE",
  });
}

export async function getProjectDashboard(
  uniqueCode: string,
): Promise<ProjectDashboard> {
  return api<ProjectDashboard>(`/projects/${uniqueCode}/dashboard`, {
    method: "GET",
  });
}

export async function getProjectTasks(
  uniqueCode: string,
  status: "open" | "pending" | "in_progress" | "completed" | "closed",
): Promise<ActiveTask[]> {
  return api<ActiveTask[]>(`/projects/${uniqueCode}/tasks?status=${status}`, {
    method: "GET",
  });
}
