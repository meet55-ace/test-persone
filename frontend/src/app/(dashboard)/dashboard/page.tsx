"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useAuth from "@/hooks/useAuth";
import { api } from "@/lib/api";
import type { Task } from "@/types/task";
import Link from "next/link";
import { Calendar } from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import DateCard from "@/components/dashboard/DateCard";
import EmployeeCard from "@/components/dashboard/EmployeeCard";

import "@/styles/dashboard.css";

export default function DashboardPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [tasksLoading, setTasksLoading] = useState(false);

    useEffect(() => {
        if (!loading && user?.role === "client") {
            router.push("/projects");
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (user?.role === "employee") {
            setTasksLoading(true);
            api<Task[]>("/tasks/me")
                .then((res) => setTasks(res))
                .catch((err) => console.error("Error fetching employee tasks:", err))
                .finally(() => setTasksLoading(false));
        }
    }, [user]);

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

    const todayStr = new Date().toISOString().split("T")[0];

    // Filter tasks
    const overdueTasks = tasks.filter(t => {
        if (t.status === "completed" || t.status === "closed") return false;
        if (!t.due_date) return false;
        const dueStr = new Date(t.due_date).toISOString().split("T")[0];
        return dueStr < todayStr;
    });

    const todayTasks = tasks.filter(t => {
        if (t.status === "completed" || t.status === "closed") return false;
        if (!t.due_date) return false;
        const dueStr = new Date(t.due_date).toISOString().split("T")[0];
        return dueStr === todayStr;
    });

    const upcomingTasks = tasks.filter(t => {
        if (t.status === "completed" || t.status === "closed") return false;
        if (!t.due_date) return false;
        const dueStr = new Date(t.due_date).toISOString().split("T")[0];
        return dueStr > todayStr;
    });

    const completedTasks = tasks.filter(t => t.status === "completed" || t.status === "closed");

    const renderTaskCard = (t: Task) => {
        const progress = t.percent_complete ?? 0;
        const formattedDate = t.due_date ? new Date(t.due_date).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "No date";
        return (
            <Link href={`/tasks/view/${t.unique_code}`} key={t.unique_code} className="task-card">
                <span className="task-card-project">{t.project_name}</span>
                <h5 className="task-card-name">{t.task_name}</h5>
                <div className="task-card-due">
                    <Calendar size={13} />
                    <span>Due: {formattedDate}</span>
                </div>
                <div className="task-progress-wrapper">
                    <div className="task-progress-info">
                        <span>Progress</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="task-progress-bar-container">
                        <div className="task-progress-bar" style={{ width: `${progress}%` }} />
                    </div>
                </div>
            </Link>
        );
    };

    return (
        <main className="dashboard-page">
            <div className="container-custom">

                <PageHeader
                    breadcrumb="Home"
                    title={`${greeting}, ${user.user_name}`}
                    subtitle="Welcome back! Here's what's happening today."
                    buttonText="Add Employee"
                    buttonLink="/employees/add"
                    showButton={user.user_type === "admin"}
                />

                <div className="dashboard-cards">
                    <DateCard />
                    {user.user_type === "admin" && (
                        <EmployeeCard />
                    )}
                </div>

                {user.role === "employee" && (
                    <div className="employee-tasks-dashboard">
                        <h3>My Task Board</h3>
                        {tasksLoading ? (
                            <div style={{ color: "var(--muted)", fontSize: "14px" }}>Loading tasks...</div>
                        ) : (
                            <div className="task-board-grid">
                                {/* Overdue Column */}
                                <div className="task-board-column">
                                    <div className="task-board-column-header overdue">
                                        <h4>Overdue</h4>
                                        <span className="column-badge">{overdueTasks.length}</span>
                                    </div>
                                    <div className="task-cards-list">
                                        {overdueTasks.length === 0 ? (
                                            <div className="column-empty-state">No overdue tasks</div>
                                        ) : (
                                            overdueTasks.map(renderTaskCard)
                                        )}
                                    </div>
                                </div>

                                {/* Today's Column */}
                                <div className="task-board-column">
                                    <div className="task-board-column-header today">
                                        <h4>Due Today</h4>
                                        <span className="column-badge">{todayTasks.length}</span>
                                    </div>
                                    <div className="task-cards-list">
                                        {todayTasks.length === 0 ? (
                                            <div className="column-empty-state">No tasks due today</div>
                                        ) : (
                                            todayTasks.map(renderTaskCard)
                                        )}
                                    </div>
                                </div>

                                {/* Upcoming Column */}
                                <div className="task-board-column">
                                    <div className="task-board-column-header upcoming">
                                        <h4>Upcoming</h4>
                                        <span className="column-badge">{upcomingTasks.length}</span>
                                    </div>
                                    <div className="task-cards-list">
                                        {upcomingTasks.length === 0 ? (
                                            <div className="column-empty-state">No upcoming tasks</div>
                                        ) : (
                                            upcomingTasks.map(renderTaskCard)
                                        )}
                                    </div>
                                </div>

                                {/* Completed Column */}
                                <div className="task-board-column">
                                    <div className="task-board-column-header completed">
                                        <h4>Completed</h4>
                                        <span className="column-badge">{completedTasks.length}</span>
                                    </div>
                                    <div className="task-cards-list">
                                        {completedTasks.length === 0 ? (
                                            <div className="column-empty-state">No completed tasks</div>
                                        ) : (
                                            completedTasks.map(renderTaskCard)
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

            </div>
        </main>
    );
}