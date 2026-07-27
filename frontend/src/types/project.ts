export type Project = {
  id: number;

  project_code: string;
  project_name: string;

  owner_name: string;

  tasks: {
    total: number;
    percent_complete: number;
  };

  start_date: string;
  end_date: string;

  status: "active" | "deactivated";
};
