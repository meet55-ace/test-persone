"use client";



import type { EmployeeFormData } from "@/types/employee-form";
import type { Department, Designation } from "@/types/department";

import "@/styles/add-employee.css";
import EmployeeSteps from "../EmployeeSteps";
import PersonalDetailsForm from "../PersonalDetailsForm";
import ProfessionalDetailsForm from "../ProfessionalDetailsForm";

type Props = {
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;

  title: string;
  subtitle: string;

  formData: EmployeeFormData;

  departments: Department[];
  designations: Designation[];

  handleChange: (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => void;

  handlePhoto: (file: File) => void;

  generatePassword: () => void;

  onSubmit: () => void;

  mode?: "add" | "edit";
};

export default function EmployeeFormLayout({
    step,
    setStep,

    title,
    subtitle,

    formData,

    departments,
    designations,

    handleChange,

    generatePassword,

    onSubmit,

    mode = "add",
}: Props)  {
  return (
    <div className="employee-layout">
      <EmployeeSteps step={step} setStep={setStep} />

      <div className="employee-form-card">
        {step === 1 && (
          <>
            <h2>{title}</h2>

            <p>{subtitle}</p>

            <hr className="form-divider" />

            <PersonalDetailsForm
              formData={formData}
              handleChange={handleChange}
              // handlePhoto={handlePhoto}
              onNext={() => setStep(2)}
            />
          </>
        )}

        {step === 2 && (
          <>
            <h2>Professional Details</h2>

            <p>Update employee professional information.</p>

            <hr className="form-divider" />

            <ProfessionalDetailsForm
              formData={formData}
              departments={departments}
              designations={designations}
              handleChange={handleChange}
              generatePassword={generatePassword}
              onPrevious={() => setStep(1)}
              onSubmit={onSubmit}
              mode={mode}
            />
          </>
        )}
      </div>
    </div>
  );
}
