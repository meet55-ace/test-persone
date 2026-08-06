"use client";

import { useEffect, useState } from "react";
import { X, Key, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { Employee } from "@/types/employee";
import "@/styles/employee-drawer.css";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  employee?: Employee | null;
  onClose: () => void;
  onSaved: () => void;
};

function generateSecurePassword(length = 10): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export default function EmployeeDrawer({
  open,
  mode,
  employee,
  onClose,
  onSaved,
}: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"employee" | "pm">("employee");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (mode === "edit" && employee) {
        setFullName(`${employee.first_name || ""} ${employee.last_name || ""}`.trim());
        setEmail(employee.email || "");
        setUsername(employee.user_name || "");
        setPassword("");
        setRole(employee.role === "pm" || employee.role === "Project Manager" ? "pm" : "employee");
      } else {
        setFullName("");
        setEmail("");
        setUsername("");
        setPassword(generateSecurePassword(10));
        setRole("employee");
      }
    }
  }, [open, mode, employee]);

  if (!open) return null;

  const handleGeneratePassword = () => {
    const newPw = generateSecurePassword(10);
    setPassword(newPw);
    toast.success("New password generated!");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim()) {
      toast.error("Full Name is required");
      return;
    }
    if (!email.trim()) {
      toast.error("Email is required");
      return;
    }
    if (!username.trim()) {
      toast.error("Username is required");
      return;
    }
    if (mode === "create" && !password.trim()) {
      toast.error("Password is required");
      return;
    }

    try {
      setSubmitting(true);
      if (mode === "create") {
        await api("/employees", {
          method: "POST",
          body: JSON.stringify({
            full_name: fullName.trim(),
            email: email.trim(),
            user_name: username.trim(),
            password: password.trim(),
            role,
          }),
        });
        toast.success("Employee created successfully!");
      } else if (mode === "edit" && employee) {
        const payload: Record<string, string> = {
          full_name: fullName.trim(),
          email: email.trim(),
          user_name: username.trim(),
          role,
        };
        if (password.trim()) {
          payload.password = password.trim();
        }
        await api(`/employees/${employee.unique_code}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Employee updated successfully!");
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to save employee");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="employee-drawer-backdrop" onClick={onClose}>
      <div
        className="employee-drawer-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="employee-drawer-header">
          <div>
            <h2>{mode === "create" ? "Add Employee" : "Edit Employee"}</h2>
            <p className="employee-drawer-subtitle">
              {mode === "create"
                ? "Add a new user to the task management portal."
                : "Update employee account details."}
            </p>
          </div>
          <button
            type="button"
            className="employee-drawer-close"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="employee-drawer-body">
          {/* Full Name */}
          <div className="drawer-form-group">
            <label htmlFor="drawer-fullname">Full Name *</label>
            <input
              id="drawer-fullname"
              type="text"
              placeholder="e.g. Alex Morgan"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          {/* Email */}
          <div className="drawer-form-group">
            <label htmlFor="drawer-email">Email Address *</label>
            <input
              id="drawer-email"
              type="email"
              placeholder="e.g. alex@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Username */}
          <div className="drawer-form-group">
            <label htmlFor="drawer-username">Username *</label>
            <input
              id="drawer-username"
              type="text"
              placeholder="e.g. alex.morgan"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {/* Auto Generated Password */}
          <div className="drawer-form-group">
            <div className="flex-label">
              <label htmlFor="drawer-password">
                {mode === "edit" ? "New Password (Optional)" : "Password *"}
              </label>
              <button
                type="button"
                className="btn-auto-generate"
                onClick={handleGeneratePassword}
              >
                <RefreshCw size={13} /> Auto Generate
              </button>
            </div>
            <div className="password-input-wrapper">
              <input
                id="drawer-password"
                type="text"
                placeholder={mode === "edit" ? "Leave empty to keep existing password" : "Auto generated password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={mode === "create"}
              />
              <Key size={16} className="password-icon" />
            </div>
          </div>

          {/* Role Selection */}
          <div className="drawer-form-group">
            <label htmlFor="drawer-role">Select Role *</label>
            <select
              id="drawer-role"
              className="drawer-select-input"
              value={role}
              onChange={(e) => setRole(e.target.value as "employee" | "pm")}
              required
            >
              <option value="employee">Employee</option>
              <option value="pm">Project Manager</option>
            </select>
          </div>

          <div className="employee-drawer-footer">
            <button
              type="button"
              className="drawer-btn-cancel"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="drawer-btn-submit"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : mode === "create"
                ? "Create Employee"
                : "Update Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
