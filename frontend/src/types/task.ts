export type TaskStatus =
  | "open"
  | "pending"
  | "in_progress"
  | "closed";

export type TaskPriority = "none" | "low" | "medium" | "high";

export type TaskAssignee = {
  unique_code: string;
  name: string;
};

export type Task = {
  unique_code: string;

  task_name: string;
  description?: string;

  project_unique_code: string;
  project_name: string;

  task_list_unique_code?: string;
  task_list_name?: string;

  start_date: string;
  due_date: string;

  priority: TaskPriority;
  status: TaskStatus;
  percent_complete: number;

  owner_unique_code?: string;
  owner_name?: string;

  task_id?: number;
  project_code?: string;

  assignees?: TaskAssignee[];
  files?: TaskFile[];
  client_unique_code?: string;
  client_company_name?: string;
  client_name?: string;
  client_username?: string;
};

export type TaskFile = {
  unique_code: string;
  file_name: string;
  file_path: string;
  mime_type?: string;
  file_size?: number;
  uploaded_at?: string;
};

export type TaskPagination = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type TaskListResponse = {
  data: Task[];
  pagination: TaskPagination;
};

export type TaskFiltersState = {
  status: TaskStatus | "all";
  priority: TaskPriority | "";
  project_unique_code: string;
  search: string;
  page: number;
  limit: number;
};
