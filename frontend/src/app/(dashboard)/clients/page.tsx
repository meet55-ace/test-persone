"use client";

import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";
import {
  X,
  Key,
  Pencil,
  Trash2,
  Plus,
  Search,
  Building2,
  Phone,
  MapPin,
  Mail,
  User,
  ShieldCheck,
  ToggleLeft,
  ToggleRight
} from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import useProjects from "@/hooks/useProjects";
import { api } from "@/lib/api";

import "@/styles/employee-table.css";
import "@/styles/tasks.css";
import "@/styles/clients.css";

type ClientProject = {
  unique_code: string;
  name: string;
  project_code: string;
};

type Client = {
  id: number;
  unique_code: string;
  first_name: string;
  last_name: string | null;
  company_name: string | null;
  phone: string | null;
  address: string | null;
  status: "active" | "inactive";
  email: string;
  username: string;
  assigned_projects: ClientProject[];
};

export default function ClientsManagementPage() {
  const { projects, loading: loadingProjects } = useProjects();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isResetPwModalOpen, setIsResetPwModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  // Form states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  
  // Password reset state
  const [newPassword, setNewPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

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
    return clients.filter(c => {
      const name = `${c.first_name} ${c.last_name || ""}`.toLowerCase();
      const company = (c.company_name || "").toLowerCase();
      const mail = c.email.toLowerCase();
      const phoneNum = (c.phone || "").toLowerCase();
      return name.includes(term) || company.includes(term) || mail.includes(term) || phoneNum.includes(term);
    });
  }, [clients, search]);

  // Open Edit Modal
  const handleEditClick = (client: Client) => {
    setSelectedClient(client);
    setFirstName(client.first_name);
    setLastName(client.last_name || "");
    setCompanyName(client.company_name || "");
    setEmail(client.email);
    setPhone(client.phone || "");
    setAddress(client.address || "");
    setUsername(client.username);
    setStatus(client.status);
    setSelectedProjects(client.assigned_projects.map(p => p.unique_code));
    setIsEditModalOpen(true);
  };

  // Open Reset Password Modal
  const handleResetPwClick = (client: Client) => {
    setSelectedClient(client);
    setNewPassword("");
    setIsResetPwModalOpen(true);
  };

  // Delete Client
  const handleDeleteClick = async (client: Client) => {
    if (!confirm(`Are you sure you want to delete client "${client.first_name} ${client.last_name || ""}"? This will also delete their login account.`)) {
      return;
    }

    try {
      await api(`/clients/${client.id}`, { method: "DELETE" });
      toast.success("Client deleted successfully.");
      setClients(prev => prev.filter(c => c.id !== client.id));
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to delete client.");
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
          company_name: client.company_name,
          phone: client.phone,
          address: client.address,
          email: client.email,
          username: client.username,
          status: newStatus
        })
      });
      setClients(prev => prev.map(c => c.id === client.id ? { ...c, status: newStatus } : c));
      toast.success(`Client ${newStatus === "active" ? "activated" : "deactivated"} successfully.`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to toggle client status.");
    }
  };

  // Handle Add Client Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !email || !username || !password) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      setSubmitLoading(true);
      await api("/clients", {
        method: "POST",
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          company_name: companyName,
          email,
          phone,
          address,
          username,
          password,
          status,
          assigned_projects: selectedProjects
        })
      });

      toast.success("Client created successfully.");
      setIsAddModalOpen(false);
      resetForm();
      fetchClients();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to create client.");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Handle Edit Client Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;

    if (!firstName || !email || !username) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      setSubmitLoading(true);
      await api(`/clients/${selectedClient.id}`, {
        method: "PUT",
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          company_name: companyName,
          email,
          phone,
          address,
          username,
          status,
          assigned_projects: selectedProjects
        })
      });

      toast.success("Client details updated successfully.");
      setIsEditModalOpen(false);
      resetForm();
      fetchClients();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to update client details.");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Handle Reset Password Submit
  const handleResetPwSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;

    if (!newPassword || newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    try {
      setResetLoading(true);
      await api(`/clients/${selectedClient.id}/reset-password`, {
        method: "POST",
        body: JSON.stringify({ password: newPassword })
      });
      toast.success("Password reset successfully.");
      setIsResetPwModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to reset password.");
    } finally {
      setResetLoading(false);
    }
  };

  // Reset form states
  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setCompanyName("");
    setEmail("");
    setPhone("");
    setAddress("");
    setUsername("");
    setPassword("");
    setStatus("active");
    setSelectedProjects([]);
    setSelectedClient(null);
  };

  // Toggle project checkbox selection
  const handleProjectCheckboxChange = (projectCode: string) => {
    setSelectedProjects(prev =>
      prev.includes(projectCode)
        ? prev.filter(c => c !== projectCode)
        : [...prev, projectCode]
    );
  };

  return (
    <main className="employee-page">
      <div className="container-custom">
        <PageHeader
          breadcrumb="Clients"
          title="Client Accounts"
          subtitle="Manage client accounts, credentials, and project assignments."
        />

        {/* Toolbar */}
        <div className="clients-toolbar">
          <div className="clients-search-wrapper">
            <Search size={18} style={{ color: "var(--muted)", marginLeft: "12px", position: "absolute" }} />
            <input
              type="text"
              placeholder="Search by name, company, email..."
              className="clients-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: "40px" }}
            />
          </div>

          <button
            type="button"
            className="clients-add-btn"
            onClick={() => {
              resetForm();
              setIsAddModalOpen(true);
            }}
          >
            <Plus size={16} />
            Add Client
          </button>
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
                  <th>Client</th>
                  <th>Company</th>
                  <th>Contact Info</th>
                  <th>Assigned Projects</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredClients.map((client) => {
                  const fullName = `${client.first_name} ${client.last_name || ""}`;
                  return (
                    <tr key={client.id}>
                      <td className="fullname">
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <span style={{ fontWeight: 600 }}>{fullName}</span>
                          <span style={{ fontSize: "12px", color: "var(--muted)" }}>@{client.username}</span>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <Building2 size={16} style={{ color: "var(--muted)" }} />
                          <span>{client.company_name || "—"}</span>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px", fontSize: "13px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <Mail size={13} style={{ color: "var(--muted)" }} />
                            <span>{client.email}</span>
                          </div>
                          {client.phone && (
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <Phone size={13} style={{ color: "var(--muted)" }} />
                              <span>{client.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td>
                        <div className="client-project-badges">
                          {client.assigned_projects.length === 0 ? (
                            <span style={{ color: "var(--muted)", fontSize: "13px", fontStyle: "italic" }}>None</span>
                          ) : (
                            client.assigned_projects.map((proj) => (
                              <span
                                key={proj.unique_code}
                                className="client-project-badge"
                                title={proj.name}
                              >
                                {proj.project_code}
                              </span>
                            ))
                          )}
                        </div>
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
                            gap: "8px"
                          }}
                          title="Toggle Status"
                        >
                          <span className={`status ${client.status}`}>
                            {client.status === "active" ? "Active" : "Inactive"}
                          </span>
                        </button>
                      </td>

                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="edit-btn"
                            title="Edit details"
                            onClick={() => handleEditClick(client)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            style={{ background: "rgba(99, 102, 241, 0.12)", color: "rgb(99, 102, 241)" }}
                            title="Reset password"
                            onClick={() => handleResetPwClick(client)}
                          >
                            <Key size={16} />
                          </button>

                          <button
                            type="button"
                            className="delete-btn"
                            title="Delete Client"
                            onClick={() => handleDeleteClick(client)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE CLIENT MODAL */}
      {isAddModalOpen && (
        <>
          <button
            type="button"
            className="task-filter-backdrop"
            aria-label="Close client form drawer"
            onClick={() => setIsAddModalOpen(false)}
          />
          <aside className="task-form-drawer open" aria-hidden={false}>
            <div className="task-filter-drawer-header">
              <div>
                <h2>Create Client Account</h2>
                <span>Set client profile details, credentials and projects.</span>
              </div>
              <button
                type="button"
                className="task-icon-button"
                title="Close"
                onClick={() => setIsAddModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form className="task-drawer-form" onSubmit={handleAddSubmit}>
              <div className="client-form-grid">
                <div className="client-form-field">
                  <label>First Name <span style={{ color: "red" }}>*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John"
                    className="client-form-input"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="client-form-field">
                  <label>Last Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Doe"
                    className="client-form-input"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="client-form-grid">
                <div className="client-form-field">
                  <label>Company Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Google Inc"
                    className="client-form-input"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
                <div className="client-form-field">
                  <label>Phone Number</label>
                  <input
                    type="text"
                    placeholder="e.g. +1 555-0199"
                    className="client-form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="client-form-field full-width">
                <label>Address</label>
                <textarea
                  placeholder="Street address, City, Country"
                  rows={2}
                  className="client-form-textarea"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <hr style={{ margin: "10px 0", borderColor: "var(--border)" }} />

              <h4 style={{ margin: "0 0 10px 0", fontSize: "14px", color: "var(--foreground)", fontWeight: 700 }}>Login Credentials</h4>

              <div className="client-form-grid">
                <div className="client-form-field">
                  <label>Login Email <span style={{ color: "red" }}>*</span></label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. john@google.com"
                    className="client-form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="client-form-field">
                  <label>Username <span style={{ color: "red" }}>*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. johndoe"
                    className="client-form-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              <div className="client-form-grid">
                <div className="client-form-field">
                  <label>Password <span style={{ color: "red" }}>*</span></label>
                  <input
                    type="password"
                    required
                    placeholder="At least 6 characters"
                    className="client-form-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div className="client-form-field">
                  <label>Initial Status</label>
                  <select
                    className="client-form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "active" | "inactive")}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <hr style={{ margin: "10px 0", borderColor: "var(--border)" }} />

              <h4 style={{ margin: "0 0 10px 0", fontSize: "14px", color: "var(--foreground)", fontWeight: 700 }}>Assign Projects</h4>
              
              {loadingProjects ? (
                <div style={{ fontSize: "13px", color: "var(--muted)", padding: "10px" }}>Loading projects...</div>
              ) : projects.length === 0 ? (
                <div style={{ fontSize: "13px", color: "var(--muted)", padding: "10px", fontStyle: "italic" }}>No projects available to assign.</div>
              ) : (
                <div className="client-project-selector">
                  {projects.map((proj) => (
                    <label key={proj.unique_code} className="client-project-checkbox-label">
                      <input
                        type="checkbox"
                        checked={selectedProjects.includes(proj.unique_code)}
                        onChange={() => handleProjectCheckboxChange(proj.unique_code)}
                      />
                      <span><strong>{proj.project_code}</strong> — {proj.project_name || proj.name}</span>
                    </label>
                  ))}
                </div>
              )}

              <div className="task-drawer-footer" style={{ marginTop: "20px" }}>
                <button type="submit" className="task-add-button" disabled={submitLoading}>
                  {submitLoading ? "Creating..." : "Save Account"}
                </button>
                <button
                  type="button"
                  className="task-secondary-button"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}

      {/* EDIT CLIENT MODAL */}
      {isEditModalOpen && selectedClient && (
        <>
          <button
            type="button"
            className="task-filter-backdrop"
            aria-label="Close edit client drawer"
            onClick={() => setIsEditModalOpen(false)}
          />
          <aside className="task-form-drawer open" aria-hidden={false}>
            <div className="task-filter-drawer-header">
              <div>
                <h2>Edit Client Details</h2>
                <span>Update client profile fields and project assignments.</span>
              </div>
              <button
                type="button"
                className="task-icon-button"
                title="Close"
                onClick={() => setIsEditModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form className="task-drawer-form" onSubmit={handleEditSubmit}>
              <div className="client-form-grid">
                <div className="client-form-field">
                  <label>First Name <span style={{ color: "red" }}>*</span></label>
                  <input
                    type="text"
                    required
                    className="client-form-input"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="client-form-field">
                  <label>Last Name</label>
                  <input
                    type="text"
                    className="client-form-input"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="client-form-grid">
                <div className="client-form-field">
                  <label>Company Name</label>
                  <input
                    type="text"
                    className="client-form-input"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
                <div className="client-form-field">
                  <label>Phone Number</label>
                  <input
                    type="text"
                    className="client-form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="client-form-field full-width">
                <label>Address</label>
                <textarea
                  rows={2}
                  className="client-form-textarea"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <hr style={{ margin: "10px 0", borderColor: "var(--border)" }} />

              <h4 style={{ margin: "0 0 10px 0", fontSize: "14px", color: "var(--foreground)", fontWeight: 700 }}>Login Profile</h4>

              <div className="client-form-grid">
                <div className="client-form-field">
                  <label>Login Email <span style={{ color: "red" }}>*</span></label>
                  <input
                    type="email"
                    required
                    className="client-form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="client-form-field">
                  <label>Username <span style={{ color: "red" }}>*</span></label>
                  <input
                    type="text"
                    required
                    className="client-form-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              <div className="client-form-field" style={{ maxWidth: "280px" }}>
                <label>Status</label>
                <select
                  className="client-form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "active" | "inactive")}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <hr style={{ margin: "10px 0", borderColor: "var(--border)" }} />

              <h4 style={{ margin: "0 0 10px 0", fontSize: "14px", color: "var(--foreground)", fontWeight: 700 }}>Assign Projects</h4>
              
              {loadingProjects ? (
                <div style={{ fontSize: "13px", color: "var(--muted)", padding: "10px" }}>Loading projects...</div>
              ) : projects.length === 0 ? (
                <div style={{ fontSize: "13px", color: "var(--muted)", padding: "10px", fontStyle: "italic" }}>No projects available.</div>
              ) : (
                <div className="client-project-selector">
                  {projects.map((proj) => (
                    <label key={proj.unique_code} className="client-project-checkbox-label">
                      <input
                        type="checkbox"
                        checked={selectedProjects.includes(proj.unique_code)}
                        onChange={() => handleProjectCheckboxChange(proj.unique_code)}
                      />
                      <span><strong>{proj.project_code}</strong> — {proj.project_name || proj.name}</span>
                    </label>
                  ))}
                </div>
              )}

              <div className="task-drawer-footer" style={{ marginTop: "20px" }}>
                <button type="submit" className="task-add-button" disabled={submitLoading}>
                  {submitLoading ? "Updating..." : "Update Account"}
                </button>
                <button
                  type="button"
                  className="task-secondary-button"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}

      {/* RESET PASSWORD MODAL */}
      {isResetPwModalOpen && selectedClient && (
        <>
          <button
            type="button"
            className="task-filter-backdrop"
            aria-label="Close password reset drawer"
            onClick={() => setIsResetPwModalOpen(false)}
          />
          <aside className="task-form-drawer open" style={{ width: "min(440px, 100vw)", minWidth: "auto" }} aria-hidden={false}>
            <div className="task-filter-drawer-header">
              <div>
                <h2>Reset Password</h2>
                <span>Change user password</span>
              </div>
              <button
                type="button"
                className="task-icon-button"
                title="Close"
                onClick={() => setIsResetPwModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form className="task-drawer-form" onSubmit={handleResetPwSubmit}>
              <div style={{ marginBottom: "16px", background: "rgba(99, 102, 241, 0.08)", padding: "12px 16px", borderRadius: "8px", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                <p style={{ margin: 0, fontSize: "13px", color: "rgb(99, 102, 241)", fontWeight: 500 }}>
                  You are resetting the password for client <strong>{selectedClient.first_name} {selectedClient.last_name || ""}</strong> (username: <strong>{selectedClient.username}</strong>).
                </p>
              </div>

              <div className="client-form-field">
                <label>New Password <span style={{ color: "red" }}>*</span></label>
                <input
                  type="password"
                  required
                  placeholder="At least 6 characters"
                  className="client-form-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div className="task-drawer-footer" style={{ marginTop: "auto" }}>
                <button type="submit" className="task-add-button" style={{ background: "rgb(99, 102, 241)" }} disabled={resetLoading}>
                  {resetLoading ? "Resetting..." : "Reset Password"}
                </button>
                <button
                  type="button"
                  className="task-secondary-button"
                  onClick={() => setIsResetPwModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}
    </main>
  );
}
