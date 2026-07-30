"use client";

const tasks = [
  {
    unique_code: "1",
    task_name: "Homepage Design",
    task_list: "Design Phase",
    owner_name: "Meet Padaliya",
    priority: "High",
    status: "Open",
    due_date: "05 Aug 2026",
  },
  {
    unique_code: "2",
    task_name: "Employee CRUD",
    task_list: "Development",
    owner_name: "Riya Patel",
    priority: "Medium",
    status: "In Progress",
    due_date: "08 Aug 2026",
  },
  {
    unique_code: "3",
    task_name: "Testing Module",
    task_list: "QA",
    owner_name: "Jay Shah",
    priority: "Low",
    status: "Completed",
    due_date: "10 Aug 2026",
  },
  {
    unique_code: "4",
    task_name: "API Integration",
    task_list: "Development",
    owner_name: "Harsh Patel",
    priority: "High",
    status: "Open",
    due_date: "12 Aug 2026",
  },
];

export default function ProjectActiveTasks() {
  return (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h3>Active Tasks</h3>

        <span className="task-total">
          {tasks.length} Tasks
        </span>
      </div>

      <div className="active-task-list">
        {tasks.map((task) => (
          <div
            key={task.unique_code}
            className="active-task-item"
          >
            <h4>{task.task_name}</h4>

            <p>
              {task.task_list} • {task.owner_name}
            </p>

            <div className="active-task-meta">
              <span
                className={`priority ${task.priority.toLowerCase()}`}
              >
                {task.priority}
              </span>

              <span
                className={`status ${task.status
                  .toLowerCase()
                  .replace(/\s/g, "-")}`}
              >
                {task.status}
              </span>

              <span className="due-date">
                {task.due_date}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}