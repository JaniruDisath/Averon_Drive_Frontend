import { useEffect, useState } from "react";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import FormInput from "../../components/FormInput";
import { staffRoles } from "../../utils/constants";
import { formatDate } from "../../utils/formatters";

const initialForm = {
  fullName: "",
  email: "",
  password: "",
  phone: "",
  role: "FRONT_DESK",
};

const roleIcons = {
  CUSTOMER: "person",
  FRONT_DESK: "support_agent",
  MECHANIC: "engineering",
  CLEANER: "cleaning_services",
  MANAGER: "admin_panel_settings",
  OWNER: "workspace_premium",
  ADMIN: "shield_person",
};

function UserManagementPage({ mode = "staff" }) {
  const isCustomerMode = mode === "customers";
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [roleDrafts, setRoleDrafts] = useState({});
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    try {
      const response = await apiClient.get("/users");
      const filteredUsers = response.data.filter((user) =>
        isCustomerMode ? user.role === "CUSTOMER" : user.role !== "CUSTOMER"
      );

      setUsers(filteredUsers);
      setRoleDrafts(
        filteredUsers.reduce((drafts, user) => {
          drafts[user.id] = user.role;
          return drafts;
        }, {})
      );
    } catch (loadError) {
      setUsers([]);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [isCustomerMode]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const openCreateModal = () => {
    setFormData(initialForm);
    setError("");
    setMessage("");
    setIsUserModalOpen(true);
  };

  const closeUserModal = () => {
    setFormData(initialForm);
    setIsUserModalOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await apiClient.post("/users", formData);
      setMessage("Staff user created successfully.");
      closeUserModal();
      loadUsers();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to create user."));
    }
  };

  const updateRole = async (userId) => {
    try {
      await apiClient.patch(`/users/${userId}/role`, { role: roleDrafts[userId] });
      loadUsers();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update role."));
    }
  };

  const toggleStatus = async (user) => {
    try {
      await apiClient.patch(`/users/${user.id}/status`, { active: !user.active });
      loadUsers();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update user status."));
    }
  };

  const columns = [
    {
      header: "Name",
      render: (row) => (
        <div className="user-name-cell">
          <span className="role-avatar" title={row.role.replaceAll("_", " ")}>
            <span className="material-symbols-outlined" aria-hidden="true">
              {roleIcons[row.role] || "person"}
            </span>
          </span>
          <span>{row.fullName}</span>
        </div>
      ),
    },
    { header: "Email", accessor: "email" },
    { header: "Phone", accessor: "phone" },
    { header: "Created", render: (row) => formatDate(row.createdAt) },
    {
      header: "Role",
      render: (row) =>
        isCustomerMode ? (
          <span className="role-chip">
            <span className="material-symbols-outlined" aria-hidden="true">
              person
            </span>
            Customer
          </span>
        ) : (
          <div className="table-actions">
            <select
              className="inline-select"
              value={roleDrafts[row.id] || row.role}
              onChange={(event) =>
                setRoleDrafts((current) => ({ ...current, [row.id]: event.target.value }))
              }
            >
              {staffRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <button type="button" className="button small-button" onClick={() => updateRole(row.id)}>
              Save Role
            </button>
          </div>
        ),
    },
    {
      header: "Status",
      render: (row) => (
        <button type="button" className="button small-button" onClick={() => toggleStatus(row)}>
          {row.active ? "Deactivate" : "Activate"}
        </button>
      ),
    },
  ];

  const visibleUsers =
    isCustomerMode || selectedRole === "ALL"
      ? users
      : users.filter((user) => user.role === selectedRole);

  return (
    <DashboardLayout
      title={isCustomerMode ? "Customer Management" : "Staff Management"}
      action={
        !isCustomerMode && (
          <button type="button" className="button primary-button" onClick={openCreateModal}>
            <span className="material-symbols-outlined" aria-hidden="true">
              add
            </span>
            Create User
          </button>
        )
      }
    >
      {message && <div className="alert success-alert">{message}</div>}
      {error && <div className="alert error-alert">{error}</div>}

      {!isCustomerMode && isUserModalOpen && (
        <div className="modal-overlay" role="presentation" onMouseDown={closeUserModal}>
          <section
            className="modal-card user-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 id="user-modal-title">Create Staff User</h2>
              </div>
              <button type="button" className="icon-button modal-close-button" aria-label="Close form" onClick={closeUserModal}>
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSubmit}>
              <FormInput label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} required />
              <FormInput label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required />
              <FormInput label="Phone" name="phone" value={formData.phone} onChange={handleChange} required />
              <FormInput label="Password" name="password" type="password" value={formData.password} onChange={handleChange} required />
              <FormInput label="Role" name="role" type="select" value={formData.role} onChange={handleChange} options={staffRoles} required />
              <div className="button-row modal-actions">
                <button type="submit" className="button primary-button">
                  Create User
                </button>
                <button type="button" className="button ghost-button" onClick={closeUserModal}>
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <section className="panel">
        {!isCustomerMode && (
          <div className="role-filter-bar" aria-label="Filter staff by role">
            {["ALL", ...staffRoles].map((role) => (
              <button
                key={role}
                type="button"
                className={`role-filter-button ${selectedRole === role ? "active" : ""}`}
                onClick={() => setSelectedRole(role)}
              >
                {role === "ALL" ? "All" : role.replaceAll("_", " ")}
              </button>
            ))}
          </div>
        )}
        <DataTable columns={columns} rows={visibleUsers} />
      </section>
    </DashboardLayout>
  );
}

export default UserManagementPage;
