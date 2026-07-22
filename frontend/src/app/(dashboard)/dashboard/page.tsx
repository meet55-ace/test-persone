"use client";

import useAuth from "@/hooks/useAuth";

import PageHeader from "@/components/common/PageHeader";
import DateCard from "@/components/dashboard/DateCard";

import "@/styles/dashboard.css";
import EmployeeCard from "@/components/dashboard/EmployeeCard";

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  const hour = new Date().getHours();

  let greeting = "Good Evening";

  if (hour < 12) {
    greeting = "Good Morning";
  } else if (hour < 17) {
    greeting = "Good Afternoon";
  }

  return (
    <main className="dashboard-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Home"
          title={`${greeting}, ${user.username}`}
          subtitle="Welcome back! Here's what's happening today."
          buttonText="Add Employee"
          buttonLink="/employees/add"
          showButton
        />

        <div className="dashboard-cards">
          <DateCard />
          <EmployeeCard/>
        </div>
      </div>
    </main>
  );
}