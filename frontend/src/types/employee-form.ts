export type EmployeeFormData = {
  // Personal Details
  photo: File | null;

  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  local_address: string;

  // Professional Details
  company: string;
  application_date: string;
  employee_id: string;
  user_name: string;
  password: string;
  role: string;

  // These will store the API unique_code values
  department_id: string;
  designation_id: string;

  joining_date: string;
  training_start_date: string;
  training_end_date: string;
  official_job_start_date: string;
  official_job_end_date: string;

  status: string;
};

export const initialEmployeeFormData: EmployeeFormData = {
  // Personal Details
  photo: null,

  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  dob: "",
  gender: "",
  local_address: "",

  // Professional Details
  company: "",
  application_date: "",
  employee_id: "",
  user_name: "",
  password: "",
  role: "",

  // API unique_code values
  department_id: "",
  designation_id: "",

  joining_date: "",
  training_start_date: "",
  training_end_date: "",
  official_job_start_date: "",
  official_job_end_date: "",

  status: "on",
};