export type EmployeeFormData = {
  full_name: string;
  email: string;
  user_name: string;
  password: string;
  role: "employee" | "pm";
};

export const initialEmployeeFormData: EmployeeFormData = {
  full_name: "",
  email: "",
  user_name: "",
  password: "",
  role: "employee",
};