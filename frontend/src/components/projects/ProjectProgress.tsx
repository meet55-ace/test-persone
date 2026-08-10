
"use client";

type Props = {
  total: number;
  closed: number;
};

export default function ProjectProgress({
  total,
  closed,
}: Props) {
  const safeTotal = Math.max(total, 0);

  const safeClosed = Math.min(
    Math.max(closed, 0),
    safeTotal,
  );

  const open = safeTotal - safeClosed;

  const percent =
    safeTotal > 0
      ? Math.round((safeClosed / safeTotal) * 100)
      : 0;

  return (
    <div className="project-progress">
      {/* Closed Tasks - Left */}
      <div className="progress-side progress-closed">
        <strong>{safeClosed}</strong>
      </div>

      <div className="progress-center">
        <div className="progress-line">
          <div
            className="progress-fill"
            style={{
              width: `${percent}%`,
            }}
          />

          <span className="progress-percent">
            {percent}%
          </span>
        </div>
      </div>

      {/* Open Tasks - Right */}
      <div className="progress-side progress-open">
        <strong>{open}</strong>
      </div>
    </div>
  );
}

