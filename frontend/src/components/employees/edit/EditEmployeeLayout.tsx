"use client";

import { useState } from "react";

import EmployeeFormLayout from "../EmployeeFormLayout";

import type { Employee } from "@/types/employee";
import type { Department, Designation } from "@/types/department";

import { EmployeeFormData } from "@/types/employee-form";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

type Props = {
  employee: Employee;

  departments: Department[];
  designations: Designation[];
};

function getInitialFormData(employee: Employee): EmployeeFormData {
  return {
    photo: null,

    first_name: employee.first_name || "",
    last_name: employee.last_name || "",
    email: employee.email || "",
    phone: employee.phone || "",

    dob: employee.dob ? employee.dob.slice(0, 10) : "",

    gender: employee.gender || "",

    local_address: employee.local_address || "",

    company: employee.company || "",

    application_date: employee.application_date
      ? employee.application_date.slice(0, 10)
      : "",

    employee_id: employee.employee_id || "",

    user_name: employee.user_name || "",

    password: "",

    role: employee.role || "",

    department_id: employee.department_id || "",

    designation_id: employee.designation_id || "",

    joining_date: employee.joining_date
      ? employee.joining_date.slice(0, 10)
      : "",

    training_start_date: employee.training_start_date
      ? employee.training_start_date.slice(0, 10)
      : "",

    training_end_date: employee.training_end_date
      ? employee.training_end_date.slice(0, 10)
      : "",

    official_job_start_date: employee.official_job_start_date
      ? employee.official_job_start_date.slice(0, 10)
      : "",

    official_job_end_date: employee.official_job_end_date
      ? employee.official_job_end_date.slice(0, 10)
      : "",

    status: employee.status || "on",
  };
}

export default function EditEmployeeLayout({
  employee,
  departments,
  designations,
}: Props) {
  const [step, setStep] = useState(1);
  const router = useRouter();

  const [formData, setFormData] = useState<EmployeeFormData>(() =>
    getInitialFormData(employee),
  );

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  

  // const handlePhoto = (file: File) => {
  //   setFormData((prev) => ({
  //     ...prev,
  //     photo: file,
  //   }));
  // };

  const generatePassword = () => {};

 const handleSubmit = async () => {
   try {
     await api(`/employees/${employee.unique_code}`, {
       method: "PUT",
       body: JSON.stringify({
         first_name: formData.first_name,
         last_name: formData.last_name,
         email: formData.email,

         user_name: formData.user_name,

         role: formData.role,
         phone: formData.phone,
         gender: formData.gender,
         dob: formData.dob,

         local_address: formData.local_address,

         company: formData.company,

         department_id: formData.department_id || null,
         designation_id: formData.designation_id,

         joining_date: formData.joining_date,

         application_date: formData.application_date,
         employee_id: formData.employee_id,

         training_start_date: formData.training_start_date,

         training_end_date: formData.training_end_date,

         official_job_start_date: formData.official_job_start_date,

         official_job_end_date: formData.official_job_end_date,

         status: formData.status,
       }),
     });

     toast.success("Employee updated successfully!");

     router.push("/employees");
   } catch (error) {
     toast.error(
       error instanceof Error ? error.message : "Failed to update employee.",
     );
   }
 };

  return (
    <EmployeeFormLayout
          step={step}
          setStep={setStep}
          title="Edit Employee"
          subtitle="Update employee details."
          formData={formData}
          departments={departments}
          designations={designations}
          handleChange={handleChange}
          // handlePhoto={handlePhoto}
          generatePassword={generatePassword}
          onSubmit={handleSubmit} mode={"edit"}    />
  );
}
