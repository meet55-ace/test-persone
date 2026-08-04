import { api } from "./api";

import type { ActiveTask, ProjectDashboard } from "@/types/project-dashboard";

import type {
<<<<<<< HEAD
  Project,
  ProjectStatus,
=======
  Project,
  ProjectStatus,
  ProjectUser,
>>>>>>> 8656ce9a69e2a2da9654639d085c21a97fae2513
} from "@/types/project";
import { ProjectDocument } from "@/types/project-document";

type ProjectPayload = {
<<<<<<< HEAD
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

export async function addProject(
  data: ProjectPayload,
) {
  return api("/projects", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateProject(
  uniqueCode: string,
  data: ProjectPayload,
) {
  return api(
    `/projects/${uniqueCode}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
  );
=======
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
>>>>>>> 8656ce9a69e2a2da9654639d085c21a97fae2513
}

export async function updateProjectStatus(
  uniqueCode: string,
  status: ProjectStatus,
) {
<<<<<<< HEAD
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
=======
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
export async function getProjectUsers(projectCode: string) {
  return api<ProjectUser[]>(`/projects/${projectCode}/users`, {
    method: "GET",
  });
}
export async function getProjectDocuments(
  projectCode: string,
): Promise<ProjectDocument[]> {
  return api<ProjectDocument[]>(
    `/projects/${projectCode}/documents`,
    {
      method: "GET",
    },
  );
}
export async function uploadProjectDocuments(
  projectCode: string,
  files: File[],
) {
  const formData = new FormData();

  formData.append("file", files[0]);

  return api(
    `/projects/${projectCode}/documents`,
    {
      method: "POST",
      body: formData,
    },
  );
}

export async function deleteProjectDocument(
  projectCode: string,
  documentCode: string,
) {
  return api(
    `/projects/${projectCode}/documents/${documentCode}`,
    {
      method: "DELETE",
    },
  );
}
>>>>>>> 8656ce9a69e2a2da9654639d085c21a97fae2513
