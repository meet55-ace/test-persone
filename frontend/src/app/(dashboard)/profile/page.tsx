"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import { api } from "@/lib/api";
import { getUser, setUser } from "@/lib/storage";
import {
  User as UserIcon,
  Mail,
  Shield,
  CheckCircle,
  Hash,
  KeyRound,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import type { User as UserType } from "@/types/user";

import "@/styles/profile-page.css";

export default function ProfilePage() {
  const [user, setUserData] = useState<UserType | null>(() => {
    if (typeof window !== "undefined") {
      return getUser();
    }
    return null;
  });

  // Form states for profile update (Admin role)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");

  // Form states for password update (Admin role)
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    const stored = getUser();
    if (stored) {
      setUserData(stored);
      setFirstName(stored.first_name || "");
      setLastName(stored.last_name || "");
      setEmail(stored.email || "");
      setUsername(stored.user_name || "");
    }

    api<{ user: UserType }>("/auth/profile")
      .then((res) => {
        if (res.user) {
          setUser(res.user);
          setUserData(res.user);
          setFirstName(res.user.first_name || "");
          setLastName(res.user.last_name || "");
          setEmail(res.user.email || "");
          setUsername(res.user.user_name || "");
        }
      })
      .catch((err) => {
        console.error("Failed to fetch fresh profile:", err);
      });
  }, []);

  const [showClientPassword, setShowClientPassword] = useState(false);

  const isAdmin = user?.role === "admin" || user?.user_type === "admin";

  const fullName = user
    ? `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.user_name || "User Profile"
    : "User Profile";

  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

  const roleName = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : user?.user_type
    ? user.user_type.charAt(0).toUpperCase() + user.user_type.slice(1)
    : "Member";

  const handleProfileUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!firstName && !lastName && !email && !username) {
      toast.error("Please provide at least one updated field.");
      return;
    }

    setSavingProfile(true);

    try {
      const response = await api<{ message: string; user: UserType }>("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
          user_name: username,
        }),
      });

      const savedUser = response.user;
      if (savedUser) {
        setUser(savedUser);
        setUserData(savedUser);
      }

      toast.success("Profile updated successfully.");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!newPassword) {
      toast.error("Please enter a new password.");
      return;
    }

    if (!confirmPassword) {
      toast.error("Please confirm the new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    setSavingPassword(true);

    try {
      await api("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          newPassword,
        }),
      });

      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully! Keep your password saved safely.");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to update password.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <main className="profile-page" style={{ paddingBottom: "50px" }}>
      <div className="container-custom">
        <div style={{ maxWidth: "1050px", margin: "24px auto 0 auto", display: "flex", flexDirection: "column", gap: "28px" }}>
          
          {/* Header Banner & Avatar Hero Card (Admin only) */}
          {isAdmin && (
            <div
              style={{
                background: "#fff",
                border: "1px solid var(--border)",
                borderRadius: "18px",
                overflow: "hidden",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.04)"
              }}
            >
              {/* Header Gradient Cover using brand #15b4ef */}
              <div
                style={{
                  padding: "28px 32px",
                  background: "linear-gradient(135deg, #0f172a 0%, #0c253d 40%, #15b4ef 100%)",
                  position: "relative",
                  color: "#fff"
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "16px",
                    right: "20px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    background: "rgba(255, 255, 255, 0.18)",
                    backdropFilter: "blur(10px)",
                    padding: "6px 14px",
                    borderRadius: "20px",
                    color: "#fff",
                    fontSize: "12px",
                    fontWeight: 600,
                    border: "1px solid rgba(255, 255, 255, 0.25)"
                  }}
                >
                  <Sparkles size={14} style={{ color: "#7dd3fc" }} />
                  {roleName} Portal
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
                  {/* Avatar Circle */}
                  <div
                    style={{
                      width: "76px",
                      height: "76px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #15b4ef 0%, #0284c7 100%)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "28px",
                      fontWeight: 700,
                      border: "3px solid rgba(255, 255, 255, 0.8)",
                      boxShadow: "0 8px 24px rgba(21, 180, 239, 0.35)",
                      flexShrink: 0
                    }}
                  >
                    {initials}
                  </div>

                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <h1 style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: "#fff" }}>{fullName}</h1>
                      
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          padding: "4px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: 600,
                          backgroundColor: "rgba(255, 255, 255, 0.2)",
                          color: "#fff",
                          border: "1px solid rgba(255, 255, 255, 0.3)"
                        }}
                      >
                        <Shield size={13} />
                        {roleName}
                      </span>
                    </div>

                    <p style={{ margin: "6px 0 0 0", fontSize: "14px", color: "rgba(255, 255, 255, 0.85)", fontWeight: 500 }}>
                      @{user?.user_name || "username"} {user?.email ? `• ${user.email}` : ""}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* View-Only Profile Layout for Non-Admin (Client, Employee, PM) */}
          {!isAdmin ? (
            <div
              style={{
                background: "#fff",
                border: "1px solid var(--border)",
                borderRadius: "16px",
                overflow: "hidden",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.03)",
                width: "100%"
              }}
            >
              {/* Profile Card Header */}
              <div
                style={{
                  padding: "20px 28px",
                  borderBottom: "1px solid var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "#fafafa"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "18px",
                      fontWeight: 700
                    }}
                  >
                    {initials}
                  </div>
                  <div>
                    <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#0f172a" }}>
                      {fullName}
                    </h2>
                    <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>
                      @{user?.user_name || "client-1"} {user?.email ? `• ${user.email}` : ""}
                    </span>
                  </div>
                </div>

                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "6px 14px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: 600,
                    backgroundColor: "rgba(16, 185, 129, 0.1)",
                    color: "#10b981",
                    border: "1px solid rgba(16, 185, 129, 0.2)"
                  }}
                >
                  <CheckCircle size={14} />
                  Active Account
                </span>
              </div>

              {/* Profile Details Table */}
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ width: "220px", padding: "18px 28px", background: "#f8fafc", color: "#475569", fontSize: "14px", fontWeight: 600 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <UserIcon size={16} style={{ color: "#0284c7" }} />
                        Full Name
                      </div>
                    </td>
                    <td style={{ padding: "18px 28px", color: "#0f172a", fontSize: "15px", fontWeight: 600 }}>
                      {fullName}
                    </td>
                  </tr>

                  <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ width: "220px", padding: "18px 28px", background: "#f8fafc", color: "#475569", fontSize: "14px", fontWeight: 600 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Hash size={16} style={{ color: "#0284c7" }} />
                        Username
                      </div>
                    </td>
                    <td style={{ padding: "18px 28px", color: "#0f172a", fontSize: "15px", fontWeight: 600 }}>
                      @{user?.user_name || "client-1"}
                    </td>
                  </tr>

                  <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ width: "220px", padding: "18px 28px", background: "#f8fafc", color: "#475569", fontSize: "14px", fontWeight: 600 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Mail size={16} style={{ color: "#0284c7" }} />
                        Email Address
                      </div>
                    </td>
                    <td style={{ padding: "18px 28px", color: "#0f172a", fontSize: "15px", fontWeight: 600 }}>
                      {user?.email || "client@acme.com"}
                    </td>
                  </tr>

                  <tr>
                    <td style={{ width: "220px", padding: "18px 28px", background: "#f8fafc", color: "#475569", fontSize: "14px", fontWeight: 600 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <KeyRound size={16} style={{ color: "#0284c7" }} />
                        Password
                      </div>
                    </td>
                    <td style={{ padding: "18px 28px", color: "#0f172a", fontSize: "15px", fontWeight: 600 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
                        <span style={{ fontFamily: showClientPassword ? "inherit" : "monospace", letterSpacing: showClientPassword ? "normal" : "2px" }}>
                          {showClientPassword ? (user?.password || "client123") : "••••••••••••"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowClientPassword(!showClientPassword)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "6px 14px",
                            borderRadius: "8px",
                            border: "1px solid #cbd5e1",
                            background: "#fff",
                            color: "#0f172a",
                            fontSize: "13px",
                            fontWeight: 600,
                            cursor: "pointer",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.04)"
                          }}
                        >
                          {showClientPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                          {showClientPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            /* Admin & Employee Grid Section (Editable Profile & Password Reset) */
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "24px" }}>
              
              {/* Account Details Card */}
              <section
                style={{
                  background: "#fff",
                  border: "1px solid var(--border)",
                  borderRadius: "18px",
                  padding: "28px",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.03)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px"
                }}
              >
                <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: "14px" }}>
                  <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#0f172a", display: "flex", alignItems: "center", gap: "8px" }}>
                    <UserIcon size={20} style={{ color: "#15b4ef" }} />
                    Account Details
                  </h2>
                  <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#64748b" }}>
                    Your personal profile and account credentials information.
                  </p>
                </div>

                <form onSubmit={handleProfileUpdate} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                      First Name
                    </label>
                    <input
                      className="profile-input"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                      Last Name
                    </label>
                    <input
                      className="profile-input"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                      Email Address
                    </label>
                    <input
                      className="profile-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                      Username
                    </label>
                    <input
                      className="profile-input"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Username"
                    />
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      style={{
                        padding: "10px 20px",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#fff",
                        backgroundColor: "#15b4ef",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        boxShadow: "0 2px 8px rgba(21, 180, 239, 0.25)"
                      }}
                    >
                      {savingProfile ? "Saving..." : "Save Profile Info"}
                    </button>
                  </div>
                </form>
              </section>

              {/* Password & Security Management Card */}
              <section
                style={{
                  background: "#fff",
                  border: "1px solid var(--border)",
                  borderRadius: "18px",
                  padding: "28px",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.03)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px"
                }}
              >
                <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: "14px" }}>
                  <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#0f172a", display: "flex", alignItems: "center", gap: "8px" }}>
                    <KeyRound size={20} style={{ color: "#15b4ef" }} />
                    Security & Password
                  </h2>
                  <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#64748b" }}>
                    Set or change your account password to keep your portal access secure.
                  </p>
                </div>

                <form onSubmit={handlePasswordChange} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  
                  {/* New Password Input with Eye Toggle */}
                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                      New Password
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        className="profile-input"
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password (min. 6 chars)"
                        style={{ paddingRight: "44px" }}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        style={{
                          position: "absolute",
                          right: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          color: "#94a3b8",
                          cursor: "pointer",
                          padding: "4px",
                          display: "flex",
                          alignItems: "center"
                        }}
                        title={showNewPassword ? "Hide password" : "Show password"}
                      >
                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password Input with Eye Toggle */}
                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                      Confirm New Password
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        className="profile-input"
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        style={{ paddingRight: "44px" }}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        style={{
                          position: "absolute",
                          right: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          color: "#94a3b8",
                          cursor: "pointer",
                          padding: "4px",
                          display: "flex",
                          alignItems: "center"
                        }}
                        title={showConfirmPassword ? "Hide password" : "Show password"}
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginTop: "6px", flexWrap: "wrap" }}>
                    <Link
                      href="/forgot-password"
                      style={{
                        fontSize: "13px",
                        fontWeight: 600,
                        color: "#0284c7",
                        textDecoration: "none",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px"
                      }}
                    >
                      Forgot password?
                      <ArrowRight size={13} />
                    </Link>

                    <button
                      type="submit"
                      disabled={savingPassword}
                      style={{
                        padding: "10px 20px",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#fff",
                        backgroundColor: "#0f172a",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        boxShadow: "0 2px 8px rgba(15, 23, 42, 0.2)"
                      }}
                    >
                      <Lock size={15} />
                      {savingPassword ? "Updating..." : "Update Password"}
                    </button>
                  </div>

                  <div
                    style={{
                      padding: "12px 14px",
                      borderRadius: "8px",
                      background: "#f0f9ff",
                      border: "1px solid #bae6fd",
                      color: "#0369a1",
                      fontSize: "12.5px",
                      lineHeight: "1.5"
                    }}
                  >
                    💡 <strong>Forgot your password?</strong> Type your new password above and click <strong>Update Password</strong> while logged in, or click <em>Forgot password?</em> to receive a reset email.
                  </div>
                </form>
              </section>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

