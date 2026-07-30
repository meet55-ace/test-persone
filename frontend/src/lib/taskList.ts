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
