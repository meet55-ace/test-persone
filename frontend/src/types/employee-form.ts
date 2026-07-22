export type EmployeeFormData = {
  // Personal
  photo: File | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  local_address: string;

  // Professional
  company: string;
  application_date: string;
  employee_id: string;
  user_name: string;
  password: string;
  role: string;
  department_id: string;
  designation_id: string;
  joining_date: string;
  training_start_date: string;
  training_end_date: string;
  official_job_start_date: string;
  official_job_end_date: string;
  status: string;
};