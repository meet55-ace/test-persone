"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { LockKeyhole } from "lucide-react";
import { api } from "@/lib/api";
import "@/styles/login.css";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [validToken, setValidToken] = useState(!!token);

  useEffect(() => {
    setValidToken(!!token);
  }, [token]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.error("Please fill both password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    if (!token) {
      toast.error("Missing reset token.");
      return;
    }

    setLoading(true);

    try {
      await api("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
        auth: false,
      });

      toast.success("Password reset successfully. Please login.");
      router.push("/login");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-shape login-shape-left"></div>
      <div className="login-shape login-shape-right"></div>

      <div className="container-custom">
        <div className="login-header" style={{ paddingBottom: 24 }}>
          <div className="login-header-left">
            <h1 style={{ fontSize: 28, fontWeight: 700 }}>Reset Password</h1>
          </div>
        </div>

        <div className="login-content" style={{ justifyContent: "center" }}>
          <div className="login-card" style={{ maxWidth: 520 }}>
            <div className="login-card-header" style={{ marginBottom: 24 }}>
              <div className="login-icon-box">
                <LockKeyhole size={26} className="text-[var(--green)]" strokeWidth={2} />
              </div>
              <div>
                <h2 className="login-heading">Choose a new password</h2>
                <p className="login-subheading">Enter your new password and confirm to complete the reset.</p>
              </div>
            </div>

            {validToken ? (
              <form onSubmit={handleSubmit} className="login-form">
                <div className="form-group">
                  <label>New Password</label>
                  <div className="input-wrapper">
                    <input
                      type="password"
                      placeholder="Enter new password"
                      className="form-input"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <div className="input-wrapper">
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      className="form-input"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={loading}
                    />
                  </div>
                </div>

                <button type="submit" className="login-btn" disabled={loading}>
                  {loading ? "Saving..." : "Reset password"}
                </button>
              </form>
            ) : (
              <p className="login-help">Invalid or missing reset token. Please request a new password reset.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="login-page" style={{ padding: "40px", textAlign: "center" }}>Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
