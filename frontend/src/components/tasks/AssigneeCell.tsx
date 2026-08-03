"use client";

import type { TaskAssignee } from "@/types/task";

type Props = {
  assignees?: TaskAssignee[];
  ownerName?: string;
  onClick?: () => void;
};

export default function AssigneeCell({
  assignees,
  ownerName,
  onClick,
}: Props) {
  const list = assignees && assignees.length ? assignees : [];

  const initials = (name: string) =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="assignee-cell">
      <div className="assignee-avatars">
        {list.length > 0 ? (
          list
            .slice(0, 3)
            .map((assignee) => (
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

        {list.length > 3 && (
          <span className="assignee-avatar assignee-more">
            +{list.length - 3}
          </span>
        )}
      </div>

      <div className="assignee-info">
        <strong>
          {list.length > 0
            ? list[0].name
            : (ownerName ?? "Unassigned")}
          {list.length > 1 ? ` +${list.length - 1}` : ""}
        </strong>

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
