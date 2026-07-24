"use client";

import "@/styles/professional-form.css";

type Props = {
  onPrevious: () => void;
};

export default function PasswordSecurityForm({ onPrevious }: Props) {
  return (
    <>
      <div className="professional-grid">
        <div className="form-group">
          <label>New Password</label>

          <input type="password" placeholder="Enter new password" />
        </div>

        <div className="form-group">
          <label>Confirm Password</label>

          <input type="password" placeholder="Confirm password" />
        </div>
      </div>

      <div className="form-footer">
        <button type="button" className="cancel-btn" onClick={onPrevious}>
          Previous
        </button>

        <button type="button" className="next-btn">
          Update Password
        </button>
      </div>
    </>
  );
}
