"use client";

import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";
import { Pencil, Trash2, Search } from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import ClientDrawer from "@/components/clients/ClientDrawer";
import DeleteConfirmationModal from "@/components/projects/view/DeleteConfirmationModal";
import useAuth from "@/hooks/useAuth";
import { api } from "@/lib/api";

import "@/styles/employee-table.css";
import "@/styles/clients.css";

type Client = {
  id: number;
  unique_code: string;
  first_name: string;
  last_name: string | null;
  status: "active" | "inactive";
  email: string;
  username: string;
};

export default function ClientsManagementPage() {
  const { user } = useAuth();
  const isAdmin = user?.user_type === "admin" || user?.role === "admin";
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Drawer & Modal states
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  // Load clients
  const fetchClients = async () => {
    try {
      setLoading(true);
      const res = await api<Client[]>("/clients");
      setClients(res);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load clients list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // Filter clients based on search input
  const filteredClients = useMemo(() => {
    const term = search.toLowerCase().trim();
    return clients.filter((c) => {
      const name = `${c.first_name || ""} ${c.last_name || ""}`.toLowerCase();
      const mail = (c.email || "").toLowerCase();
      const uname = (c.username || "").toLowerCase();
      return name.includes(term) || mail.includes(term) || uname.includes(term);
    });
  }, [clients, search]);

  // Handlers for Drawer
  const handleAddClick = () => {
    setSelectedClient(null);
    setDrawerMode("create");
    setDrawerOpen(true);
  };

  const handleEditClick = (client: Client) => {
    setSelectedClient(client);
    setDrawerMode("edit");
    setDrawerOpen(true);
  };

  // Delete Client Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleDeleteClick = (client: Client) => {
    setClientToDelete(client);
    setDeleteModalOpen(true);
  };

  const confirmDeleteClient = async () => {
    if (!clientToDelete) return;
    try {
      setDeleteLoading(true);
      await api(`/clients/${clientToDelete.id}`, { method: "DELETE" });
      toast.success("Client deleted successfully.");
      setClients((prev) => prev.filter((c) => c.id !== clientToDelete.id));
      setDeleteModalOpen(false);
      setClientToDelete(null);
    } catch (err) {
      console.error(err);
      toast.error(
        err instanceof Error ? err.message : "Failed to delete client."
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  // Toggle client status (Active/Inactive)
  const handleStatusToggle = async (client: Client) => {
    const newStatus = client.status === "active" ? "inactive" : "active";
    try {
      await api(`/clients/${client.id}`, {
        method: "PUT",
        body: JSON.stringify({
          first_name: client.first_name,
          last_name: client.last_name,
          email: client.email,
          username: client.username,
          status: newStatus,
        }),
      });
      setClients((prev) =>
        prev.map((c) => (c.id === client.id ? { ...c, status: newStatus } : c))
      );
      toast.success(
        `Client ${newStatus === "active" ? "activated" : "deactivated"} successfully.`
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to toggle client status.");
    }
  };

  return (
    <>
      <main className="employee-page">
        <div className="container-custom">
          <PageHeader
            breadcrumb="Clients"
            title="Client Accounts"
            subtitle="Manage client accounts, roles, and access credentials."
            buttonText="Add Client"
            onButtonClick={handleAddClick}
            showButton={isAdmin}
          />

          {/* Search Toolbar */}
          <div className="clients-toolbar" style={{ marginBottom: "20px" }}>
            <div className="clients-search-wrapper" style={{ position: "relative", width: "100%", maxWidth: "420px" }}>
              <Search
                size={18}
                style={{
                  color: "var(--muted)",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  position: "absolute",
                }}
              />
              <input
                type="text"
                placeholder="Search client by name, username, email..."
                className="clients-search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: "42px", height: "42px" }}
              />
            </div>
          </div>

          {/* Client Table */}
          <div className="employee-table-wrapper">
            {loading ? (
              <div className="table-message">Loading client accounts...</div>
            ) : filteredClients.length === 0 ? (
              <div className="table-message">No client records found.</div>
            ) : (
              <table className="employee-table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Username</th>
                    <th>Status</th>
                    <th>Active</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {filteredClients.map((client) => {
                    const fullName = `${client.first_name || ""} ${client.last_name || ""}`.trim() || "Client";
                    return (
                      <tr key={client.id}>
                        <td className="fullname">
                          <span style={{ fontWeight: 600 }}>{fullName}</span>
                        </td>

                        <td>
                          <span>{client.email}</span>
                        </td>

                        <td>
                          <span>@{client.username}</span>
                        </td>

                        <td>
                          <span className={`status ${client.status}`}>
                            {client.status === "active" ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            onClick={() => handleStatusToggle(client)}
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                            }}
                            title="Toggle Status"
                          >
                            <div
                              style={{
                                width: "36px",
                                height: "20px",
                                borderRadius: "10px",
                                background: client.status === "active" ? "#10b981" : "#cbd5e1",
                                position: "relative",
                                transition: "all 0.2s",
                              }}
                            >
                              <div
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  borderRadius: "50%",
                                  background: "#ffffff",
                                  position: "absolute",
                                  top: "2px",
                                  left: client.status === "active" ? "18px" : "2px",
                                  transition: "all 0.2s",
                                }}
                              />
                            </div>
                          </button>
                        </td>

                        {isAdmin && (
                          <td>
                            <div className="table-actions">
                              <button
                                type="button"
                                className="edit-btn"
                                title="Edit client"
                                onClick={() => handleEditClick(client)}
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                className="delete-btn"
                                title="Delete client"
                                onClick={() => handleDeleteClick(client)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>

      {/* CLIENT DRAWER */}
      <ClientDrawer
        open={drawerOpen}
        mode={drawerMode}
        client={selectedClient}
        onClose={() => setDrawerOpen(false)}
        onSaved={fetchClients}
      />

      {/* DELETE CONFIRMATION MODAL */}
      <DeleteConfirmationModal
        open={deleteModalOpen}
        title="Delete Client"
        message={`Are you sure you want to delete client "${clientToDelete ? `${clientToDelete.first_name || ""} ${clientToDelete.last_name || ""}`.trim() : ""}"? This action cannot be undone.`}
        loading={deleteLoading}
        onCancel={() => {
          setDeleteModalOpen(false);
          setClientToDelete(null);
        }}
        onConfirm={confirmDeleteClient}
      />
    </>
  );
}
