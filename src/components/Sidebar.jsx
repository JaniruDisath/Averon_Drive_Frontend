import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const linkMap = {
  CUSTOMER: [
    { label: "Overview", path: "/customer/dashboard", icon: "dashboard" },
    { label: "My Bookings", path: "/customer/bookings", icon: "book_online" },
    { label: "Profile", path: "/customer/profile", icon: "account_circle" },
  ],
  FRONT_DESK: [
    { label: "Front Desk", path: "/staff/front-desk", icon: "dashboard" },
    { label: "Bookings", path: "/staff/bookings", icon: "approval" },
  ],
  MECHANIC: [
    { label: "Mechanic", path: "/staff/mechanic", icon: "build" },
    { label: "Inspections", path: "/staff/inspections", icon: "fact_check" },
  ],
  CLEANER: [
    { label: "Cleaner", path: "/staff/cleaner", icon: "cleaning_services" },
    { label: "Cleaning Tasks", path: "/staff/cleaning", icon: "checklist" },
  ],
  MANAGER: [
    { label: "Dashboard", path: "/manager/dashboard", icon: "dashboard" },
    { label: "Vehicles", path: "/manager/vehicles", icon: "directions_car" },
    { label: "Users", path: "/manager/users", icon: "badge" },
    { label: "Reports", path: "/manager/reports", icon: "analytics" },
  ],
  OWNER: [
    { label: "Owner", path: "/owner/dashboard", icon: "monitoring" },
    { label: "Reports", path: "/manager/reports", icon: "analytics" },
  ],
  ADMIN: [
    { label: "Dashboard", path: "/manager/dashboard", icon: "dashboard" },
    { label: "Vehicles", path: "/manager/vehicles", icon: "directions_car" },
    { label: "Bookings", path: "/staff/bookings", icon: "calendar_today" },
    { label: "Front Desk", path: "/staff/front-desk", icon: "approval" },
    { label: "Inspections", path: "/staff/inspections", icon: "fact_check" },
    { label: "Cleaning", path: "/staff/cleaning", icon: "cleaning_services" },
    { label: "Users", path: "/manager/users", icon: "badge" },
    { label: "Reports", path: "/manager/reports", icon: "analytics" },
  ],
};

function Sidebar() {
  const { user } = useAuth();
  const links = linkMap[user?.role] || [];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">
          <span className="material-symbols-outlined">directions_car</span>
        </div>
        <div>
          <strong>Averon Fleet</strong>
          <small>{user?.role ? user.role.replaceAll("_", " ") : "Workspace"}</small>
        </div>
      </div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink key={link.path} to={link.path}>
            <span className="material-symbols-outlined">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
      {user?.role !== "CUSTOMER" && (
        <div className="sidebar-cta">
          <NavLink to="/staff/front-desk" className="button primary-button">
            <span className="material-symbols-outlined">add</span>
            New Booking
          </NavLink>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
