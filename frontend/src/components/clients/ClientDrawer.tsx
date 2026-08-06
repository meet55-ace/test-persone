"use client";

import { useEffect, useState } from "react";
import { X, Key, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import "@/styles/employee-drawer.css";
// fsdfsdff
type ClientData = {
  id?: number;
  unique_code?: string;
  first_name?: string;
  last_name?: string | null;
  email?: string;
  username?: string;
  status?: "active" | "inactive";
};

type Props = {
  open: boolean;
  mode: "create" | "edit";
  client?: ClientData | null;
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

export default function ClientDrawer({
  open,
  mode,
  client,
  onClose,
  onSaved,
}: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (mode === "edit" && client) {
        setFullName(`${client.first_name || ""} ${client.last_name || ""}`.trim());
        setEmail(client.email || "");
        setUsername(client.username || "");
        setPassword("");
      } else {
        setFullName("");
        setEmail("");
        setUsername("");
        setPassword(generateSecurePassword(10));
      }
    }
  }, [open, mode, client]);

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
        await api("/clients", {
          method: "POST",
          body: JSON.stringify({
            full_name: fullName.trim(),
            email: email.trim(),
            username: username.trim(),
            password: password.trim(),
          }),
        });
        toast.success("Client account created successfully!");
      } else if (mode === "edit" && client && client.id) {
        const payload: Record<string, string> = {
          full_name: fullName.trim(),
          email: email.trim(),
          username: username.trim(),
        };
        if (password.trim()) {
          payload.password = password.trim();
        }
        await api(`/clients/${client.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Client account updated successfully!");
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to save client");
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
            <h2>{mode === "create" ? "Add Client" : "Edit Client"}</h2>
            <p className="employee-drawer-subtitle">
              {mode === "create"
                ? "Add a new client account to the portal."
                : "Update client account details."}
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
            <label htmlFor="client-fullname">Full Name *</label>
            <input
              id="client-fullname"
              type="text"
              placeholder="e.g. John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          {/* Email */}
          <div className="drawer-form-group">
            <label htmlFor="client-email">Email Address *</label>
            <input
              id="client-email"
              type="email"
              placeholder="e.g. john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Username */}
          <div className="drawer-form-group">
            <label htmlFor="client-username">Username *</label>
            <input
              id="client-username"
              type="text"
              placeholder="e.g. johndoe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {/* Auto Generated Password */}
          <div className="drawer-form-group">
            <div className="flex-label">
              <label htmlFor="client-password">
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
                id="client-password"
                type="text"
                placeholder={mode === "edit" ? "Leave empty to keep existing password" : "Auto generated password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={mode === "create"}
              />
              <Key size={16} className="password-icon" />
            </div>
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
                ? "Create Client"
                : "Update Client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
