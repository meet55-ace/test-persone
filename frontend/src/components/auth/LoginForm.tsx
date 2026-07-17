"use client";

import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Fake login for now
    console.log("Login Clicked");
  };

  return (
    <div className="login-card">
      <div className="login-card-header">
        <div className="login-icon-box">
          <LockKeyhole
            size={26}
            className="text-[var(--green)]"
            strokeWidth={2}
          />
        </div>

        <div>
          <h2 className="login-heading">Welcome back</h2>
          {/* <p className="login-subheading">
        Sign in to your Super Admin account
      </p> */}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="login-form">
        {/* email */}
        <div className="form-group">
          <label>Work email</label>

          <div className="input-wrapper">
            <Mail size={18} className="input-icon" />

            <input
              type="email"
              placeholder="Enter your username"
              className="form-input"
            />
          </div>
        </div>

        {/* Password */}
        <div className="form-group">
          <label>Password</label>

          <div className="input-wrapper">
            <LockKeyhole size={18} className="input-icon" />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="form-input password-input"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="password-toggle"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="login-options">
          <label className="remember-me">
            <input type="checkbox" defaultChecked />
            <span>Remember me</span>
          </label>

          <button type="button" className="forgot-password">
            Forgot password?
          </button>
        </div>

        <button type="submit" className="login-btn">
          Sign in securely
          <ArrowRight size={18} />
        </button>
      </form>

      <p className="login-help">
        Need help?
        <button type="button">Contact your organization administrator</button>
      </p>
    </div>
  );
}
