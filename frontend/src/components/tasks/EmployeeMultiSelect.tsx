"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";

import type { Employee } from "@/types/employee";

type Props = {
  employees: Employee[];
  selectedCodes: string[];
  onChange: (codes: string[]) => void;
  loading?: boolean;
  placeholder?: string;
  disabled?: boolean;
};

export default function EmployeeMultiSelect({
  employees,
  selectedCodes,
  onChange,
  loading = false,
  placeholder = "Type name to search & assign employee...",
  disabled = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedSet = useMemo(
    () => new Set(selectedCodes),
    [selectedCodes],
  );

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return employees;

    return employees.filter((employee) => {
      const fullName =
        `${employee.first_name || ""} ${employee.last_name || ""}`.toLowerCase();
      const username = (employee.user_name || "").toLowerCase();
      const email = (employee.email || "").toLowerCase();

      return fullName.includes(query) || username.includes(query) || email.includes(query);
    });
  }, [employees, search]);

  const selectedEmployees = useMemo(
    () =>
      employees.filter((employee) =>
        selectedSet.has(employee.unique_code),
      ),
    [employees, selectedSet],
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleEmployee = (code: string) => {
    if (selectedSet.has(code)) {
      onChange(selectedCodes.filter((item) => item !== code));
      return;
    }

    onChange([...selectedCodes, code]);
  };

  const removeEmployee = (code: string) => {
    onChange(selectedCodes.filter((item) => item !== code));
  };

  return (
    <div
      className={`employee-multi-select ${disabled ? "disabled" : ""}`}
      ref={containerRef}
    >
      <div
        className="employee-multi-select-search-container"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          padding: "12px 14px",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          background: "#ffffff",
        }}
      >
        <Search size={16} style={{ color: "var(--muted)", flexShrink: 0 }} />
        <input
          type="text"
          placeholder={loading ? "Loading employees..." : placeholder}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          disabled={disabled || loading}
          style={{
            width: "100%",
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: "14px",
            color: "var(--foreground)",
          }}
        />
      </div>

      {/* Selected Employee Chips */}
      {selectedEmployees.length > 0 && (
        <div className="employee-multi-select-tags" style={{ marginTop: "10px" }}>
          {selectedEmployees.map((employee) => (
            <span
              key={employee.unique_code}
              className="employee-multi-select-tag"
            >
              {employee.first_name} {employee.last_name}

              {!disabled && (
                <button
                  type="button"
                  aria-label={`Remove ${employee.first_name}`}
                  onClick={() => removeEmployee(employee.unique_code)}
                >
                  <X size={14} />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Auto-suggestions popup */}
      {open && !disabled && (
        <div className="employee-multi-select-dropdown">
          <div className="employee-multi-select-options">
            {filteredEmployees.length === 0 ? (
              <p className="employee-multi-select-empty">No matching employees found.</p>
            ) : (
              filteredEmployees.map((employee) => {
                const isSelected = selectedSet.has(employee.unique_code);

                return (
                  <button
                    key={employee.unique_code}
                    type="button"
                    className={`employee-multi-select-option ${isSelected ? "selected" : ""}`}
                    onClick={() => {
                      toggleEmployee(employee.unique_code);
                      setSearch("");
                      setOpen(false);
                    }}
                  >
                    <span className="employee-multi-select-option-avatar">
                      {employee.first_name?.[0]}
                      {employee.last_name?.[0]}
                    </span>

                    <span className="employee-multi-select-option-name">
                      {employee.first_name} {employee.last_name}
                    </span>

                    {isSelected && (
                      <span className="employee-multi-select-option-check">
                        Selected
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
