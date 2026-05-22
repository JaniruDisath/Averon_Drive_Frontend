import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { formatDate, formatLabel } from "../../utils/formatters";

function ProfilePage() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Profile" subtitle="Your account details and current access role.">
      <section className="panel detail-grid">
        <div>
          <span>Full Name</span>
          <strong>{user?.fullName}</strong>
        </div>
        <div>
          <span>Email</span>
          <strong>{user?.email}</strong>
        </div>
        <div>
          <span>Phone</span>
          <strong>{user?.phone}</strong>
        </div>
        <div>
          <span>Role</span>
          <strong>{formatLabel(user?.role)}</strong>
        </div>
        <div>
          <span>Status</span>
          <strong>{user?.active ? "Active" : "Inactive"}</strong>
        </div>
        <div>
          <span>Created At</span>
          <strong>{formatDate(user?.createdAt)}</strong>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default ProfilePage;
