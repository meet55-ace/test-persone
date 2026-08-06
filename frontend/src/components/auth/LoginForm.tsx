"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { login } from "@/lib/auth";

export default function LoginForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const trimmedLoginId = loginId.trim();
    const trimmedPassword = password.trim();

    if (!trimmedLoginId && !trimmedPassword) {
      toast.error(
        "Please enter your email or username and password."
      );
      return;
    }

    if (!trimmedLoginId) {
      toast.error(
        "Please enter your email or username."
      );
      return;
    }

    if (!trimmedPassword) {
      toast.error("Please enter your password.");
      return;
    }

    const isEmail = trimmedLoginId.includes("@");

    try {
      setLoading(true);

      await login({
        email: isEmail ? trimmedLoginId : "",
        username: isEmail ? "" : trimmedLoginId,
        password: trimmedPassword,
      });

      toast.success("Login successful");

      router.push("/dashboard");
    } catch (error) {
      if (error instanceof Error) {
        switch (error.message) {
          case "Invalid email/username or password":
            toast.error(
              "Invalid email/username or password."
            );
            break;

          case "Email/username and password are required":
            toast.error(
              "Please enter your email/username and password."
            );
            break;

          case "Login failed":
            toast.error(
              "Unable to login. Please try again."
            );
            break;

          case "Session expired. Please login again.":
            toast.error(error.message);
            break;

          default:
            toast.error(error.message);
        }
      } else {
        toast.error(
          "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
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
          <h2 className="login-heading">
            Welcome back
          </h2>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="login-form"
      >
        <div className="form-group">
          <label>Email or Username</label>

          <div className="input-wrapper">
            <Mail
              size={18}
              className="input-icon"
            />

            <input
              type="text"
              placeholder="Enter your email or username"
              className="form-input"
              value={loginId}
              onChange={(e) =>
                setLoginId(e.target.value)
              }
              autoComplete="username"
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Password</label>

          <div className="input-wrapper">
            <LockKeyhole
              size={18}
              className="input-icon"
            />

            <input
              type={
                showPassword ? "text" : "password"
              }
              placeholder="Enter your password"
              className="form-input password-input"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              autoComplete="current-password"
              disabled={loading}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword(
                  (prev) => !prev
                )
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        <div className="login-options">
          <label className="remember-me">
            <input
              type="checkbox"
              defaultChecked
            />
            <span>Remember me</span>
          </label>

          <Link href="/forgot-password" className="forgot-password">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="login-btn"
          disabled={loading}
        >
          {loading
            ? "Signing in..."
            : "Sign in securely"}

          {!loading && (
            <ArrowRight size={18} />
          )}
        </button>
      </form>

      <p className="login-help">
        Need help?
        <button type="button">
          Contact your organization
          administrator
        </button>
      </p>
    </div>
  );
}