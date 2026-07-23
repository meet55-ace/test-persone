export type Department = {
    unique_code: string;
    department_name: string;
};

export type Designation = {
    unique_code: string;
    department_id: string;
    designation_name: string;
};

export type Employee = {
    id: number;
    unique_code: string;

    // Personal
    first_name: string;
    last_name: string;
    email: string;
    user_name: string;

    phone: string;
    gender: string;
    dob: string;
    local_address: string;

    // Professional
    company: string;

    role: string;
    status: string;

    department_id: string;
    designation_id: string;

    joining_date: string;

    application_date?: string;
    employee_id?: string;

    training_start_date?: string;
    training_end_date?: string;
    official_job_start_date?: string;
    official_job_end_date?: string;

    // Optional (future use)
    password?: string;
    photo?: string;
};