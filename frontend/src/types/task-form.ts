export type TaskFormData = {
  project_code: string;
  task_list_code: string;
  task_name: string;
  description: string;
  assignee_codes: string[];
  start_date: string;
  due_date: string;
  priority: "none" | "low" | "medium" | "high";
  status: "open" | "pending" | "in_progress" | "completed" | "closed";
  percent_complete: number;
};
