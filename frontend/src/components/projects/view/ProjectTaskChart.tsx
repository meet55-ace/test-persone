"use client";

import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import type { TaskStatus } from "@/types/project-dashboard";

type Props = {
  taskStatus: TaskStatus[];
};

const STATUS_CONFIG = {
  open: {
    label: "Open",
    color: "#15b4ef",
  },
  pending: {
    label: "Pending",
    color: "#f69523",
  },
  in_progress: {
    label: "In Progress",
    color: "#ec0d91",
  },
  completed: {
    label: "Completed",
    color: "#8cc641",
  },
  closed: {
    label: "Closed",
    color: "#738092",
  },
};

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: {
    name: string;
    value: number;
    payload: {
      fill: string;
    };
  }[];
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0];

  return (
    <div className="chart-tooltip">
      <div
        className="chart-tooltip-dot"
        style={{
          background: item.payload.fill,
        }}
      />

      <div>
        <strong>{item.name}</strong>

        <p>{item.value} Tasks</p>
      </div>
    </div>
  );
}

export default function ProjectTaskChart({ taskStatus }: Props) {
  const data = taskStatus.map((item) => ({
    name: STATUS_CONFIG[item.status].label,
    value: item.count,
    fill: STATUS_CONFIG[item.status].color,
  }));

  const totalTasks = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h3>Task Status</h3>

        <span className="task-total">{totalTasks} Tasks</span>
      </div>

      <div className="task-chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              content={<CustomTooltip />}
              cursor={false}
              isAnimationActive={false}
            />

            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              outerRadius={95}
              labelLine={false}
              label={({
                cx = 0,
                cy = 0,
                midAngle = 0,
                innerRadius = 0,
                outerRadius = 0,
                percent = 0,
              }) => {
                const RADIAN = Math.PI / 180;

                const radius = innerRadius + (outerRadius - innerRadius) * 0.55;

                const x = cx + radius * Math.cos(-midAngle * RADIAN);

                const y = cy + radius * Math.sin(-midAngle * RADIAN);

                return (
                  <text
                    x={x}
                    y={y}
                    fill="#fff"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={13}
                    fontWeight={700}
                  >
                    {(percent * 100).toFixed(0)}%
                  </text>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="task-status-list">
        {data.map((item) => (
          <div key={item.name} className="task-status-item">
            <div className="task-status-left">
              <span
                className="status-dot"
                style={{
                  background: item.fill,
                }}
              />

              <span>{item.name}</span>
            </div>

            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
