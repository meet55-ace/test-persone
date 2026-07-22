"use client";

import type { EmployeeFormData } from "@/types/employee-form";

import EmployeePhotoUpload from "./EmployeePhotoUpload";

import "@/styles/employee-form.css";

type Props = {
    formData: EmployeeFormData;
    handleChange: (
        event: React.ChangeEvent<
            HTMLInputElement |
            HTMLSelectElement |
            HTMLTextAreaElement
        >
    ) => void;
    handlePhoto: (file: File) => void;
    onNext: () => void;
};

export default function PersonalDetailsForm({
    formData,
    handleChange,
    handlePhoto,
    onNext,
}: Props) {
    return (
        <>
            <EmployeePhotoUpload
                onChange={handlePhoto}
            />

            <div className="employee-form-grid">

                <div className="form-group">
                    <label>
                        First Name <span>*</span>
                    </label>

                    <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        placeholder="Enter first name"
                    />
                </div>

                <div className="form-group">
                    <label>
                        Last Name <span>*</span>
                    </label>

                    <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        placeholder="Enter last name"
                    />
                </div>

                <div className="form-group">
                    <label>
                        Email <span>*</span>
                    </label>

                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter email"
                    />
                </div>

                <div className="form-group">
                    <label>Phone Number</label>

                    <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter phone number"
                    />
                </div>

                <div className="form-group">
                    <label>Date of Birth</label>

                    <input
                        type="date"
                        name="dob"
                        value={formData.dob}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Gender</label>

                    <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                    >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                </div>

                <div className="form-group full-width">
                    <label>Address</label>

                    <textarea
                        rows={4}
                        name="local_address"
                        value={formData.local_address}
                        onChange={handleChange}
                        placeholder="Enter address"
                    />
                </div>

            </div>

            <div className="form-footer">

                <button
                    type="button"
                    className="cancel-btn"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    className="next-btn"
                    onClick={onNext}
                >
                    Next
                </button>

            </div>

        </>
    );
}