import type { Task } from "@/types/task";
import type { TaskFormData } from "@/types/task-form";

export function toInputDate(value?: string | null) {
  if (!value) return "";
  return value.slice(0, 10);
}

export function taskToFormData(task: Task): TaskFormData {
  return {
    project_code: task.project_unique_code,
    task_list_code: task.task_list_unique_code ?? "",
    task_name: task.task_name,
    description: task.description ?? "",
    assignee_codes: (task.assignees ?? []).map(
      (assignee) => assignee.unique_code,
    ),
    start_date: toInputDate(task.start_date),
    due_date: toInputDate(task.due_date),
    priority: task.priority ?? "none",
    status: task.status ?? "open",
    percent_complete: task.percent_complete ?? 0,
  };
}
