"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import type { TaskPagination as TaskPaginationType } from "@/types/task";

type Props = {
  pagination: TaskPaginationType;
  currentCount: number;
  onPageChange: (page: number) => void;
};

export default function TaskPagination({
  pagination,
  currentCount,
  onPageChange,
}: Props) {
  const { page, total, total_pages } = pagination;

  if (total === 0) {
    return null;
  }

  return (
    <div className="task-pagination">
      <span>
        Showing {currentCount} of {total} tasks
      </span>

      {total_pages > 1 && (
        <div className="task-pagination-controls">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft size={16} />
          </button>

          <span>
            Page {page} of {total_pages}
          </span>

          <button
            type="button"
            disabled={page >= total_pages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
