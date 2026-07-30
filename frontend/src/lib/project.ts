import { api } from "./api";

import type {
  Project,
  ProjectStatus,
} from "@/types/project";

export async function getProjects(
  status?: "active" | "completed" | "deactivated",
): Promise<Project[]> {
  const query = status ? `?status=${status}` : "";

  return api<Project[]>(`/projects${query}`, {
    method: "GET",
  });
}

export async function getProject(
  uniqueCode: string,
) {
  return api<Project>(
    `/projects/${uniqueCode}`,
    {
      method: "GET",
    },
  );
}

export async function addProject(data: {
  name: string;
  description: string;
  owner_code: string;
  start_date: string;
  end_date: string;
}) {
  return api("/projects", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateProject(
  uniqueCode: string,
  data: Partial<Project>,
) {
  return api(
    `/projects/${uniqueCode}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
  );
}

export async function updateProjectStatus(
  uniqueCode: string,
  status: ProjectStatus,
) {
  return api(
    `/projects/${uniqueCode}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({
        status,
      }),
    },
  );
}

export async function deleteProject(
  uniqueCode: string,
) {
  return api(
    `/projects/${uniqueCode}`,
    {
      method: "DELETE",
    },
  );
}