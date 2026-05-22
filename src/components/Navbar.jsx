import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { formatLabel } from "../utils/formatters";

function Navbar() {
  const { user, isAuthenticated, dashboardPath, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="site-header">
      <div className="container navbar">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <span className="material-symbols-outlined">directions_car</span>
          </span>
          <div>
            <strong>Averon Drive</strong>
            <small>Premium Mobility</small>
          </div>
        </Link>

        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/vehicles">Fleet</NavLink>
          <a href="/#deals">Deals</a>
          <a href="/#how-it-works">How it Works</a>
          {isAuthenticated ? (
            <>
              <NavLink to={dashboardPath}>Dashboard</NavLink>
              <button type="button" className="button ghost-button" onClick={handleLogout}>
                Logout
              </button>
              <span className="role-pill">{formatLabel(user.role)}</span>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register" className="button primary-button">
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
