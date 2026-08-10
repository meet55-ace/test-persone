"use client";

import type { ActiveTask } from "@/types/project-dashboard";
import { formatDateDMY } from "@/lib/utils";

type Props = {
  tasks: ActiveTask[];
};

export default function ProjectActiveTasks({ tasks }: Props) {
  return (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h3>Active Tasks</h3>

        <span className="task-total">{tasks.length} Tasks</span>
      </div>

      <div className="active-task-list">
        {tasks.length === 0 ? (
          <p className="empty-state">No active tasks found.</p>
        ) : (
          tasks.map((task) => (
            <div key={task.unique_code} className="active-task-item">
              <h4>{task.task_name}</h4>

              <p>
                {task.task_list_name} • {task.owner_name}
              </p>

              <div className="active-task-meta">
                <span className={`priority ${task.priority}`}>
                  {task.priority}
                </span>

                <span className={`status ${task.status.replace("_", "-")}`}>
                  {task.status.replace("_", " ")}
                </span>

                <span className="due-date">{formatDateDMY(task.due_date)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
