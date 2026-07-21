"use client";

import { useAuth } from "@/hooks/useAuth";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div style={{ padding: "40px" }}>
      <h1>Good Morning, {user?.first_name}</h1>

      <p>Role: {user?.role}</p>

      <br />

      <button
        onClick={logout}
        style={{
          padding: "10px 20px",
          cursor: "pointer",
          borderRadius: "8px",
          border: "none",
          background: "#ef4444",
          color: "#fff",
          fontWeight: 600,
        }}
      >
        Logout
      </button>
    </div>
  );
}