"use client";

import Link from "next/link";

import { ArrowRight, TriangleAlert } from "lucide-react";

import type { OverdueTask } from "@/types/project-dashboard";

type Props = {
  overdue: {
    tasks: OverdueTask[];
    total: number;
  };
};

export default function ProjectOverdueTasks({ overdue }: Props) {
  return (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h3>Overdue Tasks</h3>

        <span className="task-total">{overdue.total} Tasks</span>
      </div>

      <div className="overdue-task-list">
        {overdue.tasks.length === 0 ? (
          <p className="empty-state">No overdue tasks found.</p>
        ) : (
          overdue.tasks.map((task) => (
            <div key={task.id} className="overdue-task-item">
              <div className="overdue-icon">
                <TriangleAlert size={18} />
              </div>

              <div className="overdue-content">
                <h4>{task.task_name}</h4>

                <p>
                  {task.owner_name} • Due {task.due_date}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <Link href="#" className="dashboard-link">
        <span>View All Tasks</span>

        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
