import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../../api/apiClient";
import FormInput from "../../components/FormInput";
import { useAuth } from "../../context/AuthContext";

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      await register(formData);
      setMessage("Registration successful. You can now log in.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Registration failed."));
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
              <small>Customer Registration</small>
            </div>
          </div>

          <h1>Create your customer account.</h1>
          <p>Register once, then browse vehicles, submit booking requests, and track handover status from your portal.</p>
          {message && <div className="alert success-alert">{message}</div>}
          {error && <div className="alert error-alert">{error}</div>}

          <form className="form-grid" onSubmit={handleSubmit}>
            <FormInput label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} required />
            <FormInput label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required />
            <FormInput label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} required />
            <FormInput
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button type="submit" className="button primary-button">
              Create Account
            </button>
          </form>

          <p className="inline-note">
            Already registered? <Link to="/login">Go to login</Link>
          </p>
        </div>
      </div>

      <div className="auth-visual">
        <img
          src="https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1100&q=80"
          alt="Modern vehicle detail"
        />
        <div className="auth-visual-copy">
          <h2>Designed for reliable trips.</h2>
          <p>Keep your identity, license, branch preference, and upcoming reservations organized in one clean account.</p>
        </div>
      </div>
    </section>
  );
}

export default RegisterPage;
