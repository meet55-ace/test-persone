export type ProjectStatus =
  | "active"
  | "deactivated"
  | "completed";

export type ProjectTasks = {
  total: number;
  completed: number;
  percent_complete: number;
};

export type Project = {
  id?: number;

  unique_code: string;

  project_code: string;

  project_name: string;
  name: string;

  description?: string;

  owner_id?: string;
  owner_code?: string;

  owner_name?: string;

  users?: number;
  users_count?: number;

  start_date: string;
  end_date: string;

  status: ProjectStatus;

  tasks: ProjectTasks;
};