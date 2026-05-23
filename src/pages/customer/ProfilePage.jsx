import { useEffect, useState } from "react";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import FormInput from "../../components/FormInput";
import { useAuth } from "../../context/AuthContext";
import { formatDate, formatLabel } from "../../utils/formatters";

function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ fullName: "", phone: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setFormData({
      fullName: user?.fullName || "",
      phone: user?.phone || "",
    });
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError("");
    setMessage("");
    setFormData({
      fullName: user?.fullName || "",
      phone: user?.phone || "",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      await apiClient.put("/auth/me", formData);
      await refreshUser();
      setIsEditing(false);
      setMessage("Profile updated successfully.");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update profile."));
    }
  };

  return (
    <DashboardLayout title="Profile">
      <section className="profile-card">
        <div className="profile-card-header">
          <div className="profile-avatar">
            <span>{user?.fullName?.charAt(0) || "A"}</span>
          </div>
          <div>
            <h2>{user?.fullName}</h2>
            <p>{user?.email}</p>
          </div>
          <button type="button" className="button ghost-button profile-edit-button" onClick={() => setIsEditing(true)}>
            Edit Profile
          </button>
        </div>

        {message && <div className="alert success-alert">{message}</div>}
        {error && <div className="alert error-alert">{error}</div>}

        <div className="profile-content-grid">
          <form className="profile-edit-panel" onSubmit={handleSubmit}>
            <div className="section-header">
              <div>
                <h2>Account Information</h2>
              </div>
            </div>
            <div className="form-grid">
              <FormInput
                label="Full Name"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
              <FormInput label="Phone" name="phone" value={formData.phone} onChange={handleChange} disabled={!isEditing} required />
              <label className="form-group form-full">
                <span>Email</span>
                <input className="form-control" value={user?.email || ""} disabled readOnly />
              </label>
            </div>
            {isEditing ? (
              <div className="button-row">
                <button type="submit" className="button primary-button">
                  Save Changes
                </button>
                <button type="button" className="button ghost-button" onClick={handleCancel}>
                  Cancel
                </button>
              </div>
            ) : null}
          </form>

          <div className="profile-detail-grid">
            <div>
              <span>Role</span>
              <strong>{formatLabel(user?.role)}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{user?.active ? "Active" : "Inactive"}</strong>
            </div>
            <div>
              <span>Member Since</span>
              <strong>{formatDate(user?.createdAt)}</strong>
            </div>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default ProfilePage;
