export type Employee = {
  id: number;
  unique_code: string;
  photo: string | null;

  first_name: string;
  last_name: string;
  email: string;
  user_name: string;

  role: string;
  user_type: string;

  joining_date: string;

  status: string;
};