"use client";

import {
  UserRound,
  Clock3,
  CalendarDays,
  Wallet,
  FileText,
} from "lucide-react";

export default function EmployeeSidebar() {
  return (
    <aside className="employee-sidebar">
      <button className="sidebar-item active">
        <UserRound size={18} />
        <span>Overview</span>
      </button>

      <button className="sidebar-item">
        <Clock3 size={18} />
        <span>Attendance</span>
      </button>

      <button className="sidebar-item">
        <CalendarDays size={18} />
        <span>Leave History</span>
      </button>

      <button className="sidebar-item">
        <Wallet size={18} />
        <span>Payroll Details</span>
      </button>

      <button className="sidebar-item">
        <FileText size={18} />
        <span>Documents</span>
      </button>
    </aside>
  );
}
