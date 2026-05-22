import { useAuth } from "../context/AuthContext";
import { formatLabel } from "../utils/formatters";
import Sidebar from "./Sidebar";

function DashboardLayout({ title, subtitle, children }) {
  const { user } = useAuth();

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <label className="dashboard-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Search bookings, vehicles, or users..." type="search" />
          </label>
          <div className="dashboard-actions">
            <button className="icon-button" type="button" aria-label="Notifications">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="icon-button" type="button" aria-label="Help">
              <span className="material-symbols-outlined">help_outline</span>
            </button>
            <span className="role-pill">{formatLabel(user?.role)}</span>
          </div>
        </header>
        <main className="dashboard-canvas">
          <div className="page-heading">
            <div>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
          </div>
          <section className="dashboard-content">{children}</section>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
