"use client";

type Props = {
  total: number;
  percent: number;
};

export default function ProjectProgress({ total, percent }: Props) {
  return (
    <div className="project-progress">
      <div className="progress-header">
        <span>{total} Tasks</span>

        <span>{percent}%</span>
      </div>

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{
            width: `${percent}%`,
          }}
        />
      </div>
    </div>
  );
}
