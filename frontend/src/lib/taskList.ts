import { api } from "./api";

export type TaskListItem = {
  unique_code: string;
  name: string;
  sort_order: number;
  is_completed_list: number;
  tasks_total: number;
  tasks_completed: number;
};

export async function getTaskLists(projectCode: string) {
  return api<TaskListItem[]>(`/projects/${projectCode}/task-lists`);
}

export async function createTaskList(projectCode: string, name: string) {
  const response = await api<{
    message: string;
    task_list: TaskListItem;
  }>(`/projects/${projectCode}/task-lists`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });

  return response.task_list;
}

export async function updateTaskList(
  projectCode: string,
  taskListCode: string,
  data: Partial<Pick<TaskListItem, "name" | "sort_order" | "is_completed_list">>,
) {
  return api<{ message: string }>(
    `/projects/${projectCode}/task-lists/${taskListCode}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
  );
}

export async function deleteTaskList(
  projectCode: string,
  taskListCode: string,
) {
  return api<{ message: string }>(
    `/projects/${projectCode}/task-lists/${taskListCode}`,
    {
      method: "DELETE",
    },
  );
}
