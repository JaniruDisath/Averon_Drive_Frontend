import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../../api/apiClient";
import FormInput from "../../components/FormInput";
import { useAuth } from "../../context/AuthContext";

function LoginPage() {
  const { login, dashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const redirectPath = location.state?.from?.pathname || dashboardPath;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await login(formData);
      navigate(redirectPath);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Login failed."));
    }
  };

  return (
    <section className="auth-split">
      <div className="auth-pane">
        <div className="auth-card">
          <div className="brand">
            <span className="brand-mark">
              <span className="material-symbols-outlined">directions_car</span>
            </span>
            <div>
              <strong>Averon Drive</strong>
              <small>Smart Car Rental Management</small>
            </div>
          </div>

          <h1>Sign in to your portal.</h1>
          <p>Unified access for customers, front desk staff, mechanics, cleaners, managers, and owners.</p>
          {error && <div className="alert error-alert">{error}</div>}

          <form className="form-grid" onSubmit={handleSubmit}>
            <FormInput label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required />
            <FormInput
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button type="submit" className="button primary-button">
              Login
            </button>
          </form>

          <p className="inline-note">
            Do not have an account? <Link to="/register">Register here</Link>
          </p>
        </div>
      </div>

      <div className="auth-visual">
        <img
          src="https://images.unsplash.com/photo-1549921296-3a6b0f560c65?auto=format&fit=crop&w=1100&q=80"
          alt="Premium vehicle in a modern garage"
        />
        <div className="auth-visual-copy">
          <h2>Precision. Transparency. Momentum.</h2>
          <p>Averon Drive connects premium customer booking with the operational discipline of an enterprise fleet terminal.</p>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
