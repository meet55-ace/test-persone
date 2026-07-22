"use client";

import type { EmployeeFormData } from "@/types/employee-form";

import "@/styles/professional-form.css";

type Props = {
    formData: EmployeeFormData;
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
                        placeholder="Enter role (e.g. emp)"
                        value={formData.role}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Department</label>

                    <input
                        type="text"
                        value="Not Required"
                        disabled
                    />
                </div>

                <div className="form-group">
                    <label>Designation *</label>

                    <select
                        name="designation_id"
                        value={formData.designation_id}
                        onChange={handleChange}
                    >
                        <option value="">Select Designation</option>

                        <option value="17">Trainee PHP/WordPress Developer</option>
                        <option value="16">Jr. PHP/WordPress Developer</option>
                        <option value="18">PHP/WordPress Developer</option>
                        <option value="19">Sr. PHP/WordPress Developer</option>
                        <option value="20">Shopify Developer</option>
                        <option value="21">Laravel Developer</option>
                        <option value="22">Jr. Web Designer</option>
                        <option value="23">Web Designer</option>
                        <option value="24">Sr. Web Designer</option>
                        <option value="25">Trainee Web Designer</option>
                        <option value="26">Jr. Business Developer Executive</option>
                        <option value="27">Sr. Business Developer Executive</option>
                        <option value="28">Project Manager</option>
                        <option value="29">Business Developer Executive</option>
                        <option value="30">Trainee Quality Analyst</option>
                        <option value="31">Jr. Wordpress Developer</option>
                        <option value="32">Wordpress Developer</option>
                        <option value="33">Sr. Wordpress Developer</option>
                        <option value="34">Sr. PHP Developer</option>
                        <option value="35">PHP Developer</option>
                        <option value="36">Jr. PHP Developer</option>
                        <option value="37">Jr. Web & Graphics Designer</option>
                        <option value="38">Jr. Quality Analyst</option>
                        <option value="39">Sr. Quality Analyst</option>
                        <option value="40">Quality Analyst Manager</option>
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
                        <option value="on">Active</option>
                        <option value="off">Inactive</option>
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