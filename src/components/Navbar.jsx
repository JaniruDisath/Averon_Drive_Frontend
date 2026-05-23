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
          <img className="brand-wordmark" src="/Averon Drive Logo.png" alt="Averon Drive" />
        </Link>

        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/vehicles">Fleet</NavLink>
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
              <NavLink to="/register" className="button nav-register-button">
                Register
              </NavLink>
              <NavLink to="/login" className="button nav-login-button">
                Login
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
