export type User = {
  id: number;
  user_code: string;
  user_name: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;

  user_type: "admin" | "user" | "client";

  photo: string | null;
  password?: string;
};

