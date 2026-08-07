"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, UserPlus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

import { getProjectUsers } from "@/lib/project";
import { api } from "@/lib/api";
import useAuth from "@/hooks/useAuth";

import DeleteConfirmationModal from "./DeleteConfirmationModal";

import type { ProjectUser } from "@/types/project";
import type { Employee } from "@/types/employee";

type Props = {
  projectCode: string;
  onUserCountChange?: (count: number) => void;
};

export default function ProjectUsersTable({
  projectCode,
  onUserCountChange,
}: Props) {
  const { user } = useAuth();
  const isAdmin = user?.user_type === "admin" || user?.role === "admin";

  const [users, setUsers] = useState<ProjectUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Assign user modal state
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [selectedEmployeeCode, setSelectedEmployeeCode] = useState("");
  const [projectRole, setProjectRole] = useState("Employee");
  const [assigning, setAssigning] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getProjectUsers(projectCode);
      setUsers(response);
      if (onUserCountChange) {
        onUserCountChange(response.length);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [projectCode, onUserCountChange]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const term = search.toLowerCase().trim();
    return users.filter((u) =>
      `${u.full_name || u.user_name} ${u.username || ""} ${u.email_id || ""} ${u.project_role || ""}`
        .toLowerCase()
        .includes(term),
    );
  }, [users, search]);

  const handleOpenAssignModal = async () => {
    try {
      setLoadingEmployees(true);
      setAssignModalOpen(true);
      const res = await api<Employee[]>("/employees");
      setAllEmployees(res);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load employee list.");
    } finally {
      setLoadingEmployees(false);
    }
  };

  const unassignedEmployees = useMemo(() => {
    const assignedCodes = new Set(users.map((u) => u.employee_code));
    return allEmployees.filter((emp) => {
      if (assignedCodes.has(emp.unique_code)) return false;
      const roleLower = String(emp.role || "").toLowerCase().trim();
      const isPm = roleLower === "pm" || roleLower === "project manager" || roleLower === "project_manager";
      if (projectRole === "Project Manager") {
        return isPm;
      } else {
        return !isPm;
      }
    });
  }, [allEmployees, users, projectRole]);

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployeeCode) {
      toast.error("Please select an employee to assign.");
      return;
    }

    try {
      setAssigning(true);
      await api(`/projects/${projectCode}/users`, {
        method: "POST",
        body: JSON.stringify({
          employee_code: selectedEmployeeCode,
          project_role: projectRole,
          portal_role: projectRole,
        }),
      });
      toast.success("User assigned to project successfully.");
      setAssignModalOpen(false);
      setSelectedEmployeeCode("");
      fetchUsers();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to assign user.");
    } finally {
      setAssigning(false);
    }
  };

  // Delete user modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{ code: string; name: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const openDeleteModal = (code: string, name: string) => {
    setUserToDelete({ code, name });
    setDeleteModalOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      setDeleteLoading(true);
      await api(`/projects/${projectCode}/users/${userToDelete.code}`, {
        method: "DELETE",
      });
      toast.success("User removed from project.");
      setDeleteModalOpen(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove user from project.");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return <div style={{ padding: "20px", color: "var(--muted)" }}>Loading project users...</div>;
  }

  return (
    <div className="project-users">
      <div
        className="project-users-toolbar"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
      >
        <div className="project-users-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isAdmin && (
          <button
            type="button"
            className="page-header-btn"
            onClick={handleOpenAssignModal}
            style={{ height: "36px", padding: "0 16px" }}
          >
            <UserPlus size={16} />
            <span>Assign User to Project</span>
          </button>
        )}
      </div>

      <div className="project-users-table-wrapper">
        <table className="project-users-table">
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              {isAdmin && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((u) => {
                const displayName = u.full_name || u.user_name || "Employee";
                const displayUsername = u.username
                  ? `@${u.username}`
                  : `@${displayName.toLowerCase().replace(/\s+/g, "")}`;
                return (
                  <tr key={u.employee_code}>
                    <td className="name">{displayName}</td>
                    <td>
                      <span style={{ color: "#0284c7", fontWeight: 600, fontSize: "13px" }}>
                        {displayUsername}
                      </span>
                    </td>
                    <td>{u.email_id || "-"}</td>
                    <td>
                      <span className={`role-badge ${(() => {
                        const roles = [u.project_role, u.portal_role, u.emp_role, u.user_role, u.role]
                          .filter(Boolean)
                          .map((r) => String(r).toLowerCase().trim());
                        return roles.some((r) => r === "pm" || r === "project manager" || r === "project_manager") ? "pm" : "";
                      })()}`}>
                        {(() => {
                          const roles = [u.project_role, u.portal_role, u.emp_role, u.user_role, u.role]
                            .filter(Boolean)
                            .map((r) => String(r).toLowerCase().trim());
                          if (roles.some((r) => r === "pm" || r === "project manager" || r === "project_manager")) {
                            return "Project Manager";
                          }
                          if (roles.some((r) => r === "admin" || r === "administrator")) {
                            return "Admin";
                          }
                          if (roles.some((r) => r === "client")) {
                            return "Client";
                          }
                          return "Employee";
                        })()}
                      </span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() => openDeleteModal(u.employee_code, displayName)}
                            title="Remove user from project"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={isAdmin ? 5 : 4} className="project-users-empty">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ASSIGN USER MODAL */}
      {assignModalOpen && (
        <div className="modal-overlay" onClick={() => setAssignModalOpen(false)}>
          <div
            className="assign-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "450px" }}
          >
            <div className="assign-modal-header">
              <div>
                <h2>Assign User to Project</h2>
                <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "var(--muted)" }}>
                  Select an employee and assign project role.
                </p>
              </div>
              <button
                type="button"
                className="assign-modal-close"
                onClick={() => setAssignModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit}>
              <div className="assign-modal-body" style={{ padding: "20px" }}>
                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{ display: "block", marginBottom: "8px", fontWeight: 600, fontSize: "14px" }}
                  >
                    Project Role
                  </label>
                  <select
                    className="drawer-select-input"
                    value={projectRole}
                    onChange={(e) => {
                      setProjectRole(e.target.value);
                      setSelectedEmployeeCode("");
                    }}
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="Employee">Employee</option>
                    <option value="Project Manager">Project Manager</option>
                  </select>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{ display: "block", marginBottom: "8px", fontWeight: 600, fontSize: "14px" }}
                  >
                    Select Employee *
                  </label>
                  {loadingEmployees ? (
                    <div style={{ fontSize: "13px", color: "var(--muted)" }}>Loading employees...</div>
                  ) : unassignedEmployees.length === 0 ? (
                    <div style={{ fontSize: "13px", color: "var(--muted)", fontStyle: "italic" }}>
                      No unassigned employees with this role found.
                    </div>
                  ) : (
                    <select
                      className="drawer-select-input"
                      value={selectedEmployeeCode}
                      onChange={(e) => setSelectedEmployeeCode(e.target.value)}
                      required
                      style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                    >
                      <option value="">-- Choose Employee --</option>
                      {unassignedEmployees.map((emp) => (
                        <option key={emp.unique_code} value={emp.unique_code}>
                          {emp.first_name} {emp.last_name} ({emp.email})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div
                className="assign-modal-footer"
                style={{
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <button type="button" className="cancel-btn" onClick={() => setAssignModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="next-btn"
                  disabled={assigning || unassignedEmployees.length === 0}
                  style={{
                    background: "var(--blue)",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px 18px",
                    fontWeight: 600,
                  }}
                >
                  {assigning ? "Assigning..." : "Assign User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      <DeleteConfirmationModal
        open={deleteModalOpen}
        title="Remove User from Project"
        message={`Are you sure you want to remove user "${userToDelete?.name}" from this project?`}
        loading={deleteLoading}
        onCancel={() => {
          setDeleteModalOpen(false);
          setUserToDelete(null);
        }}
        onConfirm={confirmDeleteUser}
      />
    </div>
  );
}