"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import type { EmployeeFormData } from "@/types/employee-form";

import { api } from "@/lib/api";

import useDepartments from "@/hooks/useDepartments";


import EmployeeSteps from "../EmployeeSteps";
import PersonalDetailsForm from "../PersonalDetailsForm";
import ProfessionalDetailsForm from "../ProfessionalDetailsForm";

import "@/styles/add-employee.css";
import useDesignations from "@/hooks/useDesignations";

export default function AddEmployeeLayout() {
    const [step, setStep] = useState(1);


    const router = useRouter();

    const [formData, setFormData] =
        useState<EmployeeFormData>({
            // Personal
            photo: null,
            first_name: "",
            last_name: "",
            email: "",
            phone: "",
            dob: "",
            gender: "",
            local_address: "",

            // Professional
            company: "",
            application_date: "",
            employee_id: "",
            user_name: "",
            password: "",
            role: "",
            department_id: "",
            designation_id: "",
            joining_date: "",
            training_start_date: "",
            training_end_date: "",
            official_job_start_date: "",
            official_job_end_date: "",
            status: "on",
        });

    const { departments } = useDepartments();

    const { designations } = useDesignations(
        formData.department_id
    );

    const handleChange = (
        event: React.ChangeEvent<
            HTMLInputElement |
            HTMLSelectElement |
            HTMLTextAreaElement
        >
    ) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handlePhoto = (file: File) => {
        setFormData((prev) => ({
            ...prev,
            photo: file,
        }));
    };

    const generatePassword = () => {
        const chars =
            "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$";

        let password = "";

        for (let i = 0; i < 10; i++) {
            password += chars.charAt(
                Math.floor(
                    Math.random() * chars.length
                )
            );
        }

        setFormData((prev) => ({
            ...prev,
            password,
        }));
    };

    const handleSubmit = async () => {
        try {
            await api("/employees", {
                method: "POST",
                body: JSON.stringify({
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    email: formData.email,

                    user_name: formData.user_name,
                    password: formData.password,

                    role: formData.role,
                    user_type: "user",

                    phone: formData.phone,
                    gender: formData.gender,
                    dob: formData.dob,

                    local_address:
                        formData.local_address,

                    company: formData.company,

                    department_id:
                        formData.department_id ||
                        null,

                    designation_id:
                        formData.designation_id,

                    joining_date:
                        formData.joining_date,
                }),
            });

            toast.success(
                "Employee added successfully!"
            );

            setTimeout(() => {
                router.push("/employees");
            }, 1000);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to add employee."
            );
        }
    };

    return (
        <div className="employee-layout">
            <EmployeeSteps
                step={step}
                setStep={setStep}
            />

            <div className="employee-form-card">
                {step === 1 && (
                    <>
                        <h2>Personal Details</h2>

                        <p>
                            Fields marked with an
                            asterisk (*) are required.
                        </p>

                        <hr className="form-divider" />

                        <PersonalDetailsForm
                            formData={formData}
                            handleChange={handleChange}
                            // handlePhoto={handlePhoto}
                            
                            onNext={() =>
                                setStep(2)
                            }
                        />
                    </>
                )}

                {step === 2 && (
                    <>
                        <h2>
                            Professional Details
                        </h2>

                        <p>
                            Fill in employee
                            professional information.
                        </p>

                        <hr className="form-divider" />

                        <ProfessionalDetailsForm
                            formData={formData}
                            departments={
                                departments
                            }
                            designations={
                                designations
                            }
                            handleChange={
                                handleChange
                            }
                            generatePassword={
                                generatePassword
                            }
                            onPrevious={() =>
                                setStep(1)
                            }
                            onSubmit={
                                handleSubmit
                            }
                        />
                    </>
                )}
            </div>
        </div>
    );
}