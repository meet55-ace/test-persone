"use client";

import {
    UserRound,
    BriefcaseBusiness,
    // Wallet,
    // FileText,
    // Phone,
} from "lucide-react";

import "@/styles/employee-steps.css";

type Props = {
    step: number;
    setStep: React.Dispatch<React.SetStateAction<number>>;
};

const steps = [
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
    // {
    //     id: 3,
    //     title: "Salary Information",
    //     icon: Wallet,
    // },
    // {
    //     id: 4,
    //     title: "Documents",
    //     icon: FileText,
    // },
    // {
    //     id: 5,
    //     title: "Emergency Contact",
    //     icon: Phone,
    // },
];

export default function EmployeeSteps({
    step,
    setStep,
}: Props) {

    return (

        <aside className="employee-steps">

            {steps.map((item) => {

                const Icon = item.icon;

                return (

                    <button
                        key={item.id}
                        type="button"
                        onClick={() => setStep(item.id)}
                        className={
                            step === item.id
                                ? "step-item active"
                                : "step-item"
                        }
                    >

                        <span className="step-number">

                            {item.id}

                        </span>

                        <Icon size={18} />

                        <span>
                            {item.title}
                        </span>

                    </button>

                );

            })}

        </aside>

    );
}