import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";

function RegisterPage() {
  const { register, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    clearError();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const registeredUser = await register(form);
    if (registeredUser) {
      navigate("/login", {
        replace: true,
        state: { message: "Registration successful. Please sign in." },
      });
    }
  }

  return (
    <section className="auth-page page-wrap">
      <div className="auth-card">
        <p className="eyebrow">ULTA BEAUTY · ACCOUNT</p>
        <h1>Create an account</h1>
        <p className="auth-description">Register to access the order workspace.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              autoComplete="username"
              name="username"
              onChange={updateField}
              required
              value={form.username}
            />
          </label>
          <label>
            Email
            <input
              autoComplete="email"
              name="email"
              onChange={updateField}
              required
              type="email"
              value={form.email}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="new-password"
              name="password"
              onChange={updateField}
              required
              type="password"
              value={form.password}
            />
          </label>
          {error && (
            <p className="form-message form-message-error" role="alert">
              {error}
            </p>
          )}
          <button className="button button-primary" disabled={loading} type="submit">
            {loading ? "Creating account…" : "Register"}
          </button>
        </form>
        <p className="auth-switch">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </section>
  );
}

export default RegisterPage;
