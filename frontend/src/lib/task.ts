import { api } from "./api";

import type {
  Task,
  TaskAssignee,
  TaskListResponse,
  TaskFiltersState,
} from "@/types/task";

// GET /tasks - all projects, all tasks (paginated, filterable)
export async function getAllTasks(
  filters: Partial<TaskFiltersState> = {},
) {
  const params = new URLSearchParams();

  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status);
  }

  if (filters.priority) {
    params.set("priority", filters.priority);
  }

  if (filters.project_unique_code) {
    params.set("project_unique_code", filters.project_unique_code);
  }

  if (filters.search) {
    params.set("search", filters.search);
  }

  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 20));

  return api<TaskListResponse>(`/tasks?${params.toString()}`);
}

// GET /tasks/me - used for non-admin users, who can't call the cross-project /tasks listing
export async function getMyTasks() {
  return api<Task[]>(`/tasks/me`);
}

export async function getTask(uniqueCode: string) {
  return api<Task>(`/tasks/${uniqueCode}`);
}

export async function createTask(
  projectCode: string,
  data: {
    task_name: string;
    description?: string;
    task_list_code?: string;
    assignee_codes?: string[];
    start_date?: string;
    due_date?: string;
    priority?: string;
    status?: string;
  },
) {
  return api<{ message: string; task: Pick<Task, "unique_code"> }>(
    `/projects/${projectCode}/tasks`,
    {
    method: "POST",
    body: JSON.stringify(data),
    },
  );
}

export type TaskUpdatePayload = {
  task_name: string;
  description?: string;
  task_list_code?: string;
  assignee_codes: string[];
  start_date?: string;
  due_date?: string;
  priority: string;
  status: string;
  percent_complete: number;
};

export async function updateTask(
  uniqueCode: string,
  data: TaskUpdatePayload,
) {
  return api(`/tasks/${uniqueCode}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function updateTaskStatus(
  uniqueCode: string,
  status: string,
) {
  return api(`/tasks/${uniqueCode}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function deleteTask(uniqueCode: string) {
  return api(`/tasks/${uniqueCode}`, {
    method: "DELETE",
  });
}

export async function uploadTaskFile(uniqueCode: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);

  return api(`/tasks/${uniqueCode}/files`, {
    method: "POST",
    body: formData,
  });
}

export async function deleteTaskFile(taskCode: string, fileCode: string) {
  return api(`/tasks/${taskCode}/files/${fileCode}`, {
    method: "DELETE",
  });
}

// Multi-assignee endpoints
export async function getTaskAssignees(uniqueCode: string) {
  const response = await api<{ assignees: TaskAssignee[] }>(
    `/tasks/${uniqueCode}/assignees`,
  );

  return response.assignees;
}

export async function setTaskAssignees(
  uniqueCode: string,
  employeeCodes: string[],
) {
  const response = await api<{
    message: string;
    assignees: TaskAssignee[];
  }>(`/tasks/${uniqueCode}/assignees`, {
    method: "PUT",
    body: JSON.stringify({ employee_codes: employeeCodes }),
  });

  return response.assignees;
}
