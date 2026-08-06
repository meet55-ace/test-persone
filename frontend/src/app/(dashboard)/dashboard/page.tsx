"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useAuth from "@/hooks/useAuth";
import { api } from "@/lib/api";
import type { Task } from "@/types/task";
import type { Project } from "@/types/project";
import Link from "next/link";
import { Calendar, FolderKanban, CheckCircle2 } from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import DateCard from "@/components/dashboard/DateCard";
import EmployeeCard from "@/components/dashboard/EmployeeCard";

import "@/styles/dashboard.css";

export default function DashboardPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [projectsLoading, setProjectsLoading] = useState(false);

    const userCode = user?.user_code;
    const userRole = user?.role;
    const userType = user?.user_type;

    useEffect(() => {
        if (!loading && userRole === "client") {
            router.push("/projects");
        }
    }, [userRole, loading, router]);

    useEffect(() => {
        if (!userCode) return;

        if (userRole === "employee" || userRole === "pm" || userRole === "project_manager" || userType === "user") {
            setTasksLoading(true);
            api<Task[]>("/tasks/me")
                .then((res) => setTasks(res))
                .catch((err) => console.error("Error fetching tasks:", err))
                .finally(() => setTasksLoading(false));
        }

        if (userRole === "pm" || userRole === "project_manager" || userType === "admin") {
            setProjectsLoading(true);
            api<Project[]>("/projects")
                .then((res) => setProjects(res))
                .catch((err) => console.error("Error fetching projects:", err))
                .finally(() => setProjectsLoading(false));
        }
    }, [userCode, userRole, userType]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                Loading...
            </div>
        );
    }

    if (!user) return null;

    const isPm = user.role === "pm" || user.role === "project_manager";
    const hour = new Date().getHours();
    let greeting = "Good Evening";
    if (hour < 12) greeting = "Good Morning";
    else if (hour < 17) greeting = "Good Afternoon";

    const todayStr = new Date().toISOString().split("T")[0];

    // Filter tasks
    const overdueTasks = tasks.filter(t => {
        if (t.status === "closed") return false;
        if (!t.due_date) return false;
        const dueStr = new Date(t.due_date).toISOString().split("T")[0];
        return dueStr < todayStr;
    });

    const todayTasks = tasks.filter(t => {
        if (t.status === "closed") return false;
        if (!t.due_date) return false;
        const dueStr = new Date(t.due_date).toISOString().split("T")[0];
        return dueStr === todayStr;
    });

    const upcomingTasks = tasks.filter(t => {
        if (t.status === "closed") return false;
        if (!t.due_date) return false;
        const dueStr = new Date(t.due_date).toISOString().split("T")[0];
        return dueStr > todayStr;
    });

    const completedTasks = tasks.filter(t => t.status === "closed");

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
                    title={`${greeting}, ${user.first_name || user.user_name}`}
                    subtitle={isPm ? "Project Manager Overview — track project progress, manage team tasks, and review milestones." : "Welcome back! Here's what's happening today."}
                    buttonText="Add Employee"
                    buttonLink="/employees"
                    showButton={user.user_type === "admin"}
                />

                <div className="dashboard-cards">
                    <DateCard />
                    {user.user_type === "admin" && (
                        <EmployeeCard />
                    )}

                    {/* PM Quick Stats Cards */}
                    {isPm && (
                        <>
                            <div className="dashboard-card pm-stat-card">
                                <div className="stat-card-icon blue">
                                    <FolderKanban size={22} />
                                </div>
                                <div className="stat-card-info">
                                    <h4>{projects.length}</h4>
                                    <p>Assigned Projects</p>
                                </div>
                            </div>

                            <div className="dashboard-card pm-stat-card">
                                <div className="stat-card-icon green">
                                    <CheckCircle2 size={22} />
                                </div>
                                <div className="stat-card-info">
                                    <h4>{completedTasks.length}</h4>
                                    <p>Completed Tasks</p>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* PM Managed Projects Section */}
                {isPm && (
                    <div className="pm-projects-section" style={{ marginTop: "32px", marginBottom: "32px" }}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#1e293b", margin: 0 }}>My Projects</h3>
                            <Link href="/projects" style={{ fontSize: "14px", fontWeight: "600", color: "var(--blue)" }}>
                                View All Projects &rarr;
                            </Link>
                        </div>

                        {projectsLoading ? (
                            <div style={{ color: "var(--muted)", fontSize: "14px" }}>Loading projects...</div>
                        ) : projects.length === 0 ? (
                            <div style={{ padding: "24px", background: "#f8fafc", borderRadius: "12px", textAlign: "center", color: "#64748b" }}>
                                No projects assigned yet.
                            </div>
                        ) : (
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
                                {projects.slice(0, 4).map((p) => (
                                    <Link key={p.unique_code} href={`/projects/view/${p.unique_code}`} style={{ textDecoration: "none" }}>
                                        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "18px", transition: "all 0.2s" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                                                <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--blue)", background: "rgba(21, 180, 239, 0.08)", padding: "2px 8px", borderRadius: "4px" }}>
                                                    {p.project_code || "PROJECT"}
                                                </span>
                                                <span style={{ fontSize: "12px", fontWeight: "600", color: p.status === "active" ? "#16a34a" : "#64748b", textTransform: "capitalize" }}>
                                                    {p.status}
                                                </span>
                                            </div>
                                            <h4 style={{ fontSize: "16px", fontWeight: "700", color: "#0f172a", margin: "0 0 6px 0" }}>{p.project_name || p.name}</h4>
                                            <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 14px 0", height: "36px", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                {p.description || "No description provided."}
                                            </p>
                                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#475569", borderTop: "1px solid #f1f5f9", paddingTop: "10px" }}>
                                                <span>Tasks: {p.tasks?.completed ?? 0}/{p.tasks?.total ?? 0}</span>
                                                <span>Progress: {p.tasks?.percent_complete ?? 0}%</span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Task Board for PM / Employee */}
                {(user.role === "employee" || isPm) && (
                    <div className="employee-tasks-dashboard">
                        <h3>{isPm ? "Project Tasks Overview" : "My Task Board"}</h3>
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