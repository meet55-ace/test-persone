export type TaskStatus = {
  status: "open" | "pending" | "in_progress" | "completed" | "closed";

  count: number;
};

export type OverdueTask = {
  id: number;

  task_name: string;

  due_date: string;

  owner_name: string;
};

export type TeamStatus = {
  employee_id: number;

  user_name: string;

  tasks_overdue: number;

  tasks_today: number;

  tasks_all_open: number;
};

export type ActiveTask = {
  unique_code: string;

  task_name: string;

  task_list_unique_code: string;

  task_list_name: string;

  start_date: string;

  due_date: string;

  priority: "high" | "medium" | "low";

  status: "open" | "pending" | "in_progress" | "completed" | "closed";

  percent_complete: number;

  owner_unique_code: string;

  owner_name: string;
};

export type ProjectDashboard = {
  task_status: TaskStatus[];

  overdue_work_items: {
    tasks: OverdueTask[];
    total: number;
  };

  team_status: TeamStatus[];
};
