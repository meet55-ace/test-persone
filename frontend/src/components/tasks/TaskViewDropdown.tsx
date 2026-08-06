"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Anchor } from "lucide-react";
import type { TaskStatus } from "@/types/task";
import "@/styles/tasks.css";

type Props = {
  currentStatus: TaskStatus | "all";
  onSelectStatus: (status: TaskStatus | "all") => void;
};

export default function TaskViewDropdown({ currentStatus, onSelectStatus }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const views: {
  id: string;
  label: string;
  status: TaskStatus | "all";
}[] = [
  { id: "all", label: "All Tasks", status: "all" },
  { id: "open", label: "Open", status: "open" },
  { id: "in_progress", label: "In Progress", status: "in_progress" },
  { id: "pending", label: "Pending", status: "pending" },
  { id: "closed", label: "Closed", status: "closed" },
];

  const currentLabel =
    views.find((v) => v.status === currentStatus)?.label ||
    (currentStatus === "all" ? "All Tasks" : currentStatus);

  const filteredViews = views.filter((v) =>
    v.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div ref={dropdownRef} className="task-view-dropdown-container">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="task-view-dropdown-trigger"
      >
        <span>{currentLabel}</span>
        <ChevronDown size={15} className={`task-view-dropdown-chevron ${isOpen ? "open" : ""}`} />
      </button>

      {/* Floating Popover Menu */}
      {isOpen && (
        <div className="task-view-dropdown-popover">
          {/* Search Box inside dropdown */}
          <div className="task-view-search-box">
            <Search size={14} className="task-view-search-icon" />
            <input
              type="text"
              placeholder="Search status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="task-view-search-input"
              autoFocus
            />
          </div>

          {/* Views Group */}
          {filteredViews.length > 0 ? (
            <div className="task-view-list">
              {filteredViews.map((view) => {
                const isSelected = currentStatus === view.status;
                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => {
                          onSelectStatus(view.status);
                          setIsOpen(false);
                    }}
                    className={`task-view-item ${isSelected ? "selected" : ""}`}
                  >
                    <span>{view.label}</span>
                    {isSelected && <Anchor size={14} className="task-view-item-anchor" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="task-view-empty">
              No matching status
            </div>
          )}
        </div>
      )}
    </div>
  );
}
