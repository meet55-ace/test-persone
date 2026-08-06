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

    first_name: string;
    last_name: string;
    email: string;
    user_name: string;
    role: "employee" | "pm" | string;
    status: string;
    emp_status?: string;

    password?: string;
};