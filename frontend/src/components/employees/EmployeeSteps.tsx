"use client";

import { UserRound, BriefcaseBusiness, Lock } from "lucide-react";

import "@/styles/employee-steps.css";

type Props = {
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  mode?: "add" | "edit";
};

export default function EmployeeSteps({ step, setStep, mode = "add" }: Props) {
  const steps =
    mode === "edit"
      ? [
          {
            id: 1,
            title: "Personal Details",
            icon: UserRound,
          },
          {
            id: 2,
            title: "Professional Details",
            icon: BriefcaseBusiness,
          },
          {
            id: 3,
            title: "Password & Security",
            icon: Lock,
          },
        ]
      : [
          {
            id: 1,
            title: "Personal Details",
            icon: UserRound,
          },
          {
            id: 2,
            title: "Professional Details",
            icon: BriefcaseBusiness,
          },
        ];

  return (
    <aside className="employee-steps">
      {steps.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setStep(item.id)}
            className={step === item.id ? "step-item active" : "step-item"}
          >
            <span className="step-number">{item.id}</span>

            <Icon size={18} />

            <span>{item.title}</span>
          </button>
        );
      })}
    </aside>
  );
}
