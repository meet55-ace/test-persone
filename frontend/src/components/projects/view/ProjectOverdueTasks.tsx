"use client";

import Link from "next/link";
import {
  TriangleAlert,
  ArrowRight,
} from "lucide-react";

const overdueTasks = [
  {
    unique_code: "1",
    task_name: "Homepage Design",
    owner_name: "Meet Padaliya",
    due_date: "24 Jul 2026",
    priority: "High",
  },
  {
    unique_code: "2",
    task_name: "Employee API",
    owner_name: "Riya Patel",
    due_date: "22 Jul 2026",
    priority: "Medium",
  },
  {
    unique_code: "3",
    task_name: "Testing Project Module",
    owner_name: "Jay Shah",
    due_date: "20 Jul 2026",
    priority: "Low",
  },
  {
    unique_code: "4",
    task_name: "Dashboard UI",
    owner_name: "Meet Padaliya",
    due_date: "18 Jul 2026",
    priority: "High",
  },
  {
    unique_code: "5",
    task_name: "Project API",
    owner_name: "Riya Patel",
    due_date: "17 Jul 2026",
    priority: "Medium",
  },
  {
    unique_code: "6",
    task_name: "Testing",
    owner_name: "Jay Shah",
    due_date: "16 Jul 2026",
    priority: "Low",
  },
];

export default function ProjectOverdueTasks() {
  return (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h3>Overdue Tasks</h3>

        <span className="task-total">
          {overdueTasks.length} Tasks
        </span>
      </div>

      <div className="overdue-task-list">
        {overdueTasks.map((task) => (
          <div
            key={task.unique_code}
            className="overdue-task-item"
          >
            <div className="overdue-icon">
              <TriangleAlert size={18} />
            </div>

            <div className="overdue-content">
              <h4>{task.task_name}</h4>

              <p>
                {task.owner_name} • Due {task.due_date}
              </p>
            </div>

            <span
              className={`priority ${task.priority.toLowerCase()}`}
            >
              {task.priority}
            </span>
          </div>
        ))}
      </div>

      <Link
        href="#"
        className="dashboard-link"
      >
        <span>View All Tasks</span>

        <ArrowRight size={18} />
      </Link>
    </div>
  );
}