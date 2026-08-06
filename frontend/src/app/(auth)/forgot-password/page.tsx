"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Mail } from "lucide-react";
import { api } from "@/lib/api";
import "@/styles/login.css";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!identifier.trim()) {
      toast.error("Please enter your email or username.");
      return;
    }

    try {
      setLoading(true);
      await api("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ identifier: identifier.trim() }),
        auth: false,
      });
      toast.success("If the account exists, a reset email has been sent.");
      router.push("/login");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to send reset email.");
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
            <h1 style={{ fontSize: 28, fontWeight: 700 }}>Forgot Password</h1>
          </div>
        </div>

        <div className="login-content" style={{ justifyContent: "center" }}>
          <div className="login-card" style={{ maxWidth: 520 }}>
            <div className="login-card-header" style={{ marginBottom: 24 }}>
              <div className="login-icon-box">
                <Mail size={26} className="text-[var(--green)]" strokeWidth={2} />
              </div>
              <div>
                <h2 className="login-heading">Reset your password</h2>
                <p className="login-subheading">Enter your email or username and we’ll send a reset link.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label>Email or Username</label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    type="text"
                    placeholder="Enter your email or username"
                    className="form-input"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? "Sending..." : "Send reset link"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
