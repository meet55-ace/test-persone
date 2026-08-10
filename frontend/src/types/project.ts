export type ProjectStatus = "active" | "deactivated" | "closed";

export type ProjectTasks = {
  total: number;
  closed: number;
  percent_complete: number;
  completed: number;
};

export type Project = {
  id?: number;

  unique_code: string;

  project_code?: string;

  project_name?: string;

  name?: string;

  description: string;

  owner_id?: string;

  owner_code?: string;

  owner_name?: string;

  users?: number;

  users_count?: number;

  start_date: string;

  end_date: string;

  status: ProjectStatus;

  tasks?: ProjectTasks;
};
export type ProjectUser = {
  employee_code: string;
  user_name: string;
  full_name?: string;
  username?: string;
  email_id: string;
  role?: string;
  user_role?: string;
  emp_role?: string;
  project_role: string;
  portal_role?: string;
};