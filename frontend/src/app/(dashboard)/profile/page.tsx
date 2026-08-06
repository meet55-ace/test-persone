"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import PageHeader from "@/components/common/PageHeader";
import { api } from "@/lib/api";
import { getUser, setUser } from "@/lib/storage";

import type { User } from "@/types/user";

import "@/styles/profile-page.css";

export default function ProfilePage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    const stored = getUser();
    setFirstName(stored?.first_name || "");
    setLastName(stored?.last_name || "");
    setEmail(stored?.email || "");
    setUsername(stored?.user_name || "");
  }, []);

  const handleProfileUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!firstName && !lastName && !email && !username) {
      toast.error("Please provide at least one updated field.");
      return;
    }

    setSavingProfile(true);

    try {
      const response = await api<{ message: string; user: User }>("/auth/profile", {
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
      toast.success("Password changed successfully.");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to update password.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <main className="profile-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Profile"
          title="My Profile"
          subtitle="View your account details and update your password from one place."
          breadcrumbLink="/dashboard"
        />

        <div className="profile-page-grid">
          <section className="profile-card">
            <form className="profile-form" onSubmit={handleProfileUpdate}>
              <h2>Account Information</h2>

              <div>
                <label htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  className="profile-input"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  placeholder="First name"
                />
              </div>

              <div>
                <label htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  className="profile-input"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  placeholder="Last name"
                />
              </div>

              <div>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  className="profile-input"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Email address"
                />
              </div>

              <div>
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  className="profile-input"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Username"
                />
              </div>

              <div className="profile-submit">
                <button type="submit" className="page-header-btn" disabled={savingProfile}>
                  {savingProfile ? "Saving..." : "Save profile"}
                </button>
              </div>
            </form>

          </section>

          <section className="profile-card">
            <h2>Change Password</h2>

            <form className="profile-form" onSubmit={handlePasswordChange}>
              <div>
                <label htmlFor="newPassword">New Password</label>
                <input
                  id="newPassword"
                  className="profile-input"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Enter new password"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  className="profile-input"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm new password"
                />
              </div>

              <div className="profile-submit">
                <button type="submit" className="page-header-btn" disabled={savingPassword}>
                  {savingPassword ? "Saving..." : "Update Password"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
