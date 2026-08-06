export type ProjectFormData = {
  name: string;
  description: string;
  owner_id?: string;
  owner_code?: string;
  assignee_codes?: string[];
  start_date: string;
  end_date: string;
};
