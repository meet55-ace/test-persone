"use client";

import { CalendarCheck2, Plane, Wallet } from "lucide-react";

export default function EmployeeStats() {
  return (
    <div className="employee-stats">
      <div className="stat-card">
        <div className="stat-icon blue">
          <CalendarCheck2 size={22} />
        </div>

        <div className="stat-content">
          <h3>Attendance</h3>

          <p>96%</p>

          <span>Current month attendance</span>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon green">
          <Plane size={22} />
        </div>

        <div className="stat-content">
          <h3>Leave Balance</h3>

          <p>18 Days</p>

          <span>Available paid leaves</span>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon orange">
          <Wallet size={22} />
        </div>

        <div className="stat-content">
          <h3>Payroll</h3>

          <p>₹ 0</p>

          <span>Salary information</span>
        </div>
      </div>
    </div>
  );
}
