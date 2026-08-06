"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Trash2, UserPlus, X } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import useAuth from "@/hooks/useAuth";
import DeleteConfirmationModal from "./DeleteConfirmationModal";

type ProjectClient = {
  id: number;
  project_id: number;
  client_id: number;
  assigned_at: string;
  client_code: string;
  client_name: string;
  email: string;
  username: string;
  status: string;
};

type AllClientOption = {
  id: number;
  unique_code: string;
  first_name: string;
  last_name: string | null;
  email: string;
  username: string;
};

type Props = {
  projectCode: string;
  onClientCountChange?: (count: number) => void;
};

export default function ProjectClientsTable({
  projectCode,
  onClientCountChange,
}: Props) {
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase().includes("admin") ?? false;

  const [clients, setClients] = useState<ProjectClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Assign modal state
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [allClients, setAllClients] = useState<AllClientOption[]>([]);
  const [loadingAllClients, setLoadingAllClients] = useState(false);
  const [selectedClientCode, setSelectedClientCode] = useState("");
  const [assigning, setAssigning] = useState(false);

  const fetchProjectClients = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api<ProjectClient[]>(`/projects/${projectCode}/clients`);
      setClients(res);
      if (onClientCountChange) {
        onClientCountChange(res.length);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load project clients.");
    } finally {
      setLoading(false);
    }
  }, [projectCode, onClientCountChange]);

  useEffect(() => {
    fetchProjectClients();
  }, [fetchProjectClients]);

  const filteredClients = useMemo(() => {
    const term = search.toLowerCase().trim();
    return clients.filter((c) =>
      `${c.client_name} ${c.email} ${c.username}`.toLowerCase().includes(term)
    );
  }, [clients, search]);

  const handleOpenAssignModal = async () => {
    try {
      setLoadingAllClients(true);
      setAssignModalOpen(true);
      const res = await api<AllClientOption[]>("/clients");
      setAllClients(res);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load client options.");
    } finally {
      setLoadingAllClients(false);
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientCode) {
      toast.error("Please select a client to assign.");
      return;
    }

    try {
      setAssigning(true);
      await api(`/projects/${projectCode}/clients`, {
        method: "POST",
        body: JSON.stringify({ client_code: selectedClientCode }),
      });
      toast.success("Client assigned to project successfully.");
      setAssignModalOpen(false);
      setSelectedClientCode("");
      fetchProjectClients();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to assign client");
    } finally {
      setAssigning(false);
    }
  };

  // Delete client modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<{ code: string; name: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const openDeleteModal = (code: string, name: string) => {
    setClientToDelete({ code, name });
    setDeleteModalOpen(true);
  };

  const confirmDeleteClient = async () => {
    if (!clientToDelete) return;
    try {
      setDeleteLoading(true);
      await api(`/projects/${projectCode}/clients/${clientToDelete.code}`, {
        method: "DELETE",
      });
      toast.success("Client removed from project.");
      setDeleteModalOpen(false);
      setClientToDelete(null);
      fetchProjectClients();
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove client from project.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const unassignedClients = useMemo(() => {
    const assignedCodes = new Set(clients.map((c) => c.client_code));
    return allClients.filter((ac) => !assignedCodes.has(ac.unique_code));
  }, [allClients, clients]);

  if (loading) {
    return <div style={{ padding: "20px", color: "var(--muted)" }}>Loading project clients...</div>;
  }

  return (
    <div className="project-users">
      <div className="project-users-toolbar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="project-users-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search project clients..."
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
            <span>Assign Client to Project</span>
          </button>
        )}
      </div>

      <div className="project-users-table-wrapper">
        <table className="project-users-table">
          <thead>
            <tr>
              <th>Client Name</th>
              <th>Email</th>
              <th>Username</th>
              <th>Status</th>
              {isAdmin && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <tr key={client.client_code}>
                  <td className="name">{client.client_name}</td>
                  <td>{client.email}</td>
                  <td>@{client.username}</td>
                  <td>
                    <span className={`status ${client.status}`}>
                      {client.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>
                  {isAdmin && (
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => openDeleteModal(client.client_code, client.client_name)}
                          title="Remove client from project"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={isAdmin ? 5 : 4} className="project-users-empty">
                  No clients assigned to this project.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ASSIGN CLIENT MODAL */}
      {assignModalOpen && (
        <div className="modal-overlay" onClick={() => setAssignModalOpen(false)}>
          <div className="assign-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "450px" }}>
            <div className="assign-modal-header">
              <div>
                <h2>Assign Client to Project</h2>
                <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "var(--muted)" }}>Select a client to link to this project.</p>
              </div>
              <button type="button" className="assign-modal-close" onClick={() => setAssignModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit}>
              <div className="assign-modal-body" style={{ padding: "20px" }}>
                <label className="assign-modal-label" style={{ display: "block", marginBottom: "8px", fontWeight: 600, fontSize: "14px" }}>
                  Select Client *
                </label>
                {loadingAllClients ? (
                  <div style={{ fontSize: "13px", color: "var(--muted)" }}>Loading clients...</div>
                ) : unassignedClients.length === 0 ? (
                  <div style={{ fontSize: "13px", color: "var(--muted)", fontStyle: "italic" }}>
                    All registered clients are already assigned to this project.
                  </div>
                ) : (
                  <select
                    className="drawer-select-input"
                    value={selectedClientCode}
                    onChange={(e) => setSelectedClientCode(e.target.value)}
                    required
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="">-- Choose Client --</option>
                    {unassignedClients.map((c) => {
                      const name = `${c.first_name || ""} ${c.last_name || ""}`.trim() || "Client";
                      return (
                        <option key={c.unique_code} value={c.unique_code}>
                          {name} (@{c.username} - {c.email})
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>

              <div className="assign-modal-footer" style={{ padding: "16px 20px", display: "flex", justifyContent: "flex-end", gap: "10px", borderTop: "1px solid #e2e8f0" }}>
                <button type="button" className="cancel-btn" onClick={() => setAssignModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="next-btn"
                  disabled={assigning || unassignedClients.length === 0}
                  style={{ background: "var(--blue)", color: "#fff", border: "none", borderRadius: "6px", padding: "8px 18px", fontWeight: 600 }}
                >
                  {assigning ? "Assigning..." : "Assign Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      <DeleteConfirmationModal
        open={deleteModalOpen}
        title="Remove Client from Project"
        message={`Are you sure you want to remove client "${clientToDelete?.name}" from this project?`}
        loading={deleteLoading}
        onCancel={() => {
          setDeleteModalOpen(false);
          setClientToDelete(null);
        }}
        onConfirm={confirmDeleteClient}
      />
    </div>
  );
}
