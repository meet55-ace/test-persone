"use client";

import {
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const data = [
  {
    name: "Open",
    value: 8,
    fill: "#15b4ef",
  },
  {
    name: "In Progress",
    value: 5,
    fill: "#f69523",
  },
  {
    name: "Completed",
    value: 14,
    fill: "#8cc641",
  },
  {
    name: "Closed",
    value: 3,
    fill: "#ec0d91",
  },
];

const totalTasks = data.reduce(
  (sum, item) => sum + item.value,
  0,
);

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

export default function ProjectTaskChart() {
  return (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h3>Task Status</h3>

        <span className="task-total">
          {totalTasks} Tasks
        </span>
      </div>

      <div className="task-chart">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <PieChart>
            <Tooltip
              content={<CustomTooltip />}
              isAnimationActive={false}
              cursor={false}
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
                const RADIAN =
                  Math.PI / 180;

                const radius =
                  innerRadius +
                  (outerRadius -
                    innerRadius) *
                  0.55;

                const x =
                  cx +
                  radius *
                  Math.cos(
                    -midAngle * RADIAN,
                  );

                const y =
                  cy +
                  radius *
                  Math.sin(
                    -midAngle * RADIAN,
                  );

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
          <div
            key={item.name}
            className="task-status-item"
          >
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