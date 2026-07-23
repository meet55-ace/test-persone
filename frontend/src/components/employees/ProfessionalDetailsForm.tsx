"use client";

import type { EmployeeFormData } from "@/types/employee-form";
import type {
    Department,
    Designation,
} from "@/types/department";

import "@/styles/professional-form.css";

type Props = {
    formData: EmployeeFormData;

    departments: Department[];
    designations: Designation[];

    handleChange: (
        event: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement
        >
    ) => void;

    generatePassword: () => void;
    onPrevious: () => void;
    onSubmit: () => void;
};

export default function ProfessionalDetailsForm({
    formData,
    departments,
    designations,
    handleChange,
    generatePassword,
    onPrevious,
    onSubmit,
}: Props) {
    return (
        <>
            <div className="professional-grid">

                <div className="form-group">
                    <label>Company *</label>

                    <input
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Application Date</label>

                    <input
                        type="date"
                        name="application_date"
                        value={formData.application_date}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Employee ID</label>

                    <input
                        type="text"
                        name="employee_id"
                        value={formData.employee_id}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Username *</label>

                    <input
                        type="text"
                        name="user_name"
                        value={formData.user_name}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Password *</label>

                    <div className="password-group">
                        <input
                            type="text"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                        />

                        <button
                            type="button"
                            className="generate-btn"
                            onClick={generatePassword}
                        >
                            Generate
                        </button>
                    </div>
                </div>

                <div className="form-group">
                    <label>Role *</label>

                    <input
                        type="text"
                        name="role"
                        placeholder="Enter role"
                        value={formData.role}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Department *</label>

                    <select
                        name="department_id"
                        value={formData.department_id}
                        onChange={handleChange}
                    >
                        <option value="">
                            Select Department
                        </option>

                        {departments.map((department) => (
                            <option
                                key={department.unique_code}
                                value={department.unique_code}
                            >
                                {department.department_name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Designation *</label>

                    <select
                        name="designation_id"
                        value={formData.designation_id}
                        onChange={handleChange}
                        disabled={!formData.department_id}
                    >
                        <option value="">
                            Select Designation
                        </option>

                        {designations.map((designation) => (
                            <option
                                key={designation.unique_code}
                                value={designation.unique_code}
                            >
                                {designation.designation_name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Joining Date *</label>

                    <input
                        type="date"
                        name="joining_date"
                        value={formData.joining_date}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Status</label>

                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                    >
                        <option value="on">
                            Active
                        </option>

                        <option value="off">
                            Inactive
                        </option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Training Start</label>

                    <input
                        type="date"
                        name="training_start_date"
                        value={formData.training_start_date}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Training End</label>

                    <input
                        type="date"
                        name="training_end_date"
                        value={formData.training_end_date}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Official Job Start</label>

                    <input
                        type="date"
                        name="official_job_start_date"
                        value={formData.official_job_start_date}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Official Job End</label>

                    <input
                        type="date"
                        name="official_job_end_date"
                        value={formData.official_job_end_date}
                        onChange={handleChange}
                    />
                </div>

            </div>

            <div className="form-footer">

                <button
                    type="button"
                    className="cancel-btn"
                    onClick={onPrevious}
                >
                    Previous
                </button>

                <button
                    type="button"
                    className="next-btn"
                    onClick={onSubmit}
                >
                    Save Employee
                </button>

            </div>
        </>
    );
}