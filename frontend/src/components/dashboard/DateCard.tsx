"use client";

import { CalendarDays } from "lucide-react";

import "@/styles/date-card.css";

export default function DateCard() {
  const today = new Date();

  const date = today.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const day = today.toLocaleDateString("en-IN", {
    weekday: "long",
  });

  return (
    <div className="date-card">

      <div className="date-card-body">
        <div className="date-card-icon">
          <CalendarDays size={34} />
        </div>
      <div className="date-card-header">
        <span>Today&apos;s Date</span>
      </div>

        <h3>{date}</h3>

        <p>{day}</p>
      </div>
    </div>
  );
}