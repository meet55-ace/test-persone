"use client";

import { useState } from "react";

import { TriangleAlert } from "lucide-react";

import type { Employee } from "@/types/employee";

import "@/styles/delete-employee-modal.css";

type Props = {
    open: boolean;
    employee: Employee | null;

    onClose: () => void;

    onDelete: (
        uniqueCode: string,
        permanent: boolean
    ) => void;
};

export default function DeleteEmployeeModal({
    open,
    employee,
    onClose,
    onDelete,
}: Props) {
    const [permanent, setPermanent] =
        useState(false);

    const handleClose = () => {
        setPermanent(false);
        onClose();
    };

    const handleDelete = () => {
        if (!employee) {
            return;
        }

        onDelete(
            employee.unique_code,
            permanent
        );

        setPermanent(false);
    };

    if (!open || !employee) {
        return null;
    }

    return (
        <div
            className="modal-overlay"
            onClick={handleClose}
        >
            <div
                className="delete-modal"
                onClick={(e) =>
                    e.stopPropagation()
                }
            >
                <div className="delete-header">

                    <div className="delete-icon">
                        <TriangleAlert size={30} />
                    </div>

                    <div>
                        <h2>
                            Delete Employee
                        </h2>

                        <p>
                            This action will
                            either deactivate or
                            permanently delete
                            the employee.
                        </p>
                    </div>

                </div>

                <div className="employee-delete-info">

                    <h3>
                        {employee.first_name}{" "}
                        {employee.last_name}
                    </h3>

                    <p>{employee.email}</p>

                </div>

                <label className="permanent-checkbox">

                    <input
                        type="checkbox"
                        checked={permanent}
                        onChange={(e) =>
                            setPermanent(
                                e.target.checked
                            )
                        }
                    />

                    <span>
                        Permanently delete
                        employee
                    </span>

                </label>

                <div className="modal-actions">

                    <button
                        type="button"
                        className="cancel-btn"
                        onClick={handleClose}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="delete-btnn"
                        onClick={handleDelete}
                    >
                        {permanent
                            ? "Delete Permanently"
                            : "Deactivate Employee"}
                    </button>

                </div>

            </div>
        </div>
    );
}