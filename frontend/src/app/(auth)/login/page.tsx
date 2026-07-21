"use client"
import LoginForm from "@/components/auth/LoginForm";
import Image from "next/image";
import "@/styles/login.css";
import { useRouter } from "next/navigation";
import { useEffect } from "react";



export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      router.push("/dashboard");
    }
  }, [router]);
  return (
    <main className="login-page">
      <div className="login-shape login-shape-left"></div>
      <div className="login-shape login-shape-right"></div>

      <div className="container-custom">
        {/* Header */}
        <header className="login-header">
          <div className="login-header-left">
            <Image
              src="/images/persone-logo.png"
              alt="Persone"
              width={170}
              height={40}
              priority
              style={{
                width: "170px",
                height: "auto",
              }}
            />
          </div>

          <div className="login-header-right">Enterprise secure access</div>
        </header>

        {/* Content */}
        <div className="login-content">
          {/* Left Side */}
          <div className="login-left">
            <p className="login-subtitle">PEOPLE OPERATIONS, ELEVATED</p>

            <h1 className="login-title">
              Build a workplace where everyone can thrive.
            </h1>

            <p className="login-description">
              One secure platform for your workforce, performance, payroll, and
              everyday people operations.
            </p>

            <div className="login-stats">
              <div className="login-stat">
                <h3>99.99%</h3>
                <p>Platform uptime</p>
              </div>

              <div className="login-stat">
                <h3>24/7</h3>
                <p>Enterprise support</p>
              </div>

              <div className="login-stat">
                <h3>SOC 2</h3>
                <p>Compliant</p>
              </div>
            </div>
          </div>

          {/* Right Side */}
          <LoginForm />
        </div>

        {/* Footer */}
        <footer className="login-footer">
          <p>© 2026 Persone. All rights reserved.</p>

          <div className="login-footer-links">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Security</a>
          </div>
        </footer>
      </div>
    </main>
  );
}