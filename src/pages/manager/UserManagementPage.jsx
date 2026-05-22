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

function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [roleDrafts, setRoleDrafts] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    try {
      const response = await apiClient.get("/users");
      setUsers(response.data);
      setRoleDrafts(
        response.data.reduce((drafts, user) => {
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
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await apiClient.post("/users", formData);
      setMessage("Staff user created successfully.");
      setFormData(initialForm);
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
    { header: "Name", accessor: "fullName" },
    { header: "Email", accessor: "email" },
    { header: "Phone", accessor: "phone" },
    { header: "Created", render: (row) => formatDate(row.createdAt) },
    {
      header: "Role",
      render: (row) => (
        <div className="table-actions">
          <select
            className="inline-select"
            value={roleDrafts[row.id] || row.role}
            onChange={(event) =>
              setRoleDrafts((current) => ({ ...current, [row.id]: event.target.value }))
            }
          >
            {["CUSTOMER", ...staffRoles].map((role) => (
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

  return (
    <DashboardLayout
      title="User Management"
      subtitle="Create staff accounts, assign roles, and activate or deactivate users."
    >
      {message && <div className="alert success-alert">{message}</div>}
      {error && <div className="alert error-alert">{error}</div>}

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Create Staff User</h2>
            <p>Create an account for front desk, mechanic, cleaner, management, or admin users.</p>
          </div>
        </div>
        <form className="form-grid" onSubmit={handleSubmit}>
          <FormInput label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} required />
          <FormInput label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required />
          <FormInput label="Phone" name="phone" value={formData.phone} onChange={handleChange} required />
          <FormInput label="Password" name="password" type="password" value={formData.password} onChange={handleChange} required />
          <FormInput label="Role" name="role" type="select" value={formData.role} onChange={handleChange} options={staffRoles} required />
          <button type="submit" className="button primary-button">
            Create User
          </button>
        </form>
      </section>

      <section className="panel">
        <DataTable columns={columns} rows={users} />
      </section>
    </DashboardLayout>
  );
}

export default UserManagementPage;
