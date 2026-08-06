"use client";

import type { TaskAssignee } from "@/types/task";

type Props = {
  assignees?: TaskAssignee[];
  ownerName?: string;
  extraCount?: number;
  showCountText?: boolean;
  onClick?: () => void;
};

export default function AssigneeCell({
  assignees,
  ownerName,
  extraCount,
  showCountText = true,
  onClick,
}: Props) {
  const list = assignees && assignees.length ? assignees : (ownerName ? [{ unique_code: "owner", name: ownerName }] : []);

  const initials = (name: string) =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const hiddenCount = extraCount != null ? extraCount : Math.max(list.length - 1, 0);
  const visibleAssignees = list.slice(0, 2);

  return (
    <div className="assignee-cell">
      <div className="assignee-avatars">
        {visibleAssignees.length > 0 ? (
          visibleAssignees.map((assignee) => (
            <span
              key={assignee.unique_code}
              className="assignee-avatar"
              title={assignee.name}
            >
              {initials(assignee.name)}
            </span>
          ))
        ) : (
          <span className="assignee-avatar assignee-avatar-empty">—</span>
        )}

        {hiddenCount > 0 && (
          <span className="assignee-avatar assignee-more">
            +{hiddenCount}
          </span>
        )}
      </div>

      <div className="assignee-info">
        <div className="assignee-info-top">
          <strong>{list.length > 0 ? list[0].name : ownerName ?? "Unassigned"}</strong>
          {showCountText && hiddenCount > 0 && (
            <span className="assignee-info-count">+{hiddenCount}</span>
          )}
        </div>

        {onClick && (
          <button
            type="button"
            className="assignee-change-btn"
            onClick={onClick}
          >
            Change assignee
          </button>
        )}
      </div>
    </div>
  );
}
