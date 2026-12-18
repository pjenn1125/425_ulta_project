import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";

function LoginPage() {
  const { login, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [credentials, setCredentials] = useState({ username: "", password: "" });

  function updateField(event) {
    setCredentials((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    clearError();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const user = await login(credentials);
    if (user) {
      navigate(location.state?.from?.pathname || "/", { replace: true });
    }
  }

  return (
    <section className="auth-page page-wrap">
      <div className="auth-card">
        <p className="eyebrow">ULTA BEAUTY · ACCOUNT</p>
        <h1>Welcome back</h1>
        <p className="auth-description">Sign in to continue to your workspace.</p>
        {location.state?.message && (
          <p className="form-message form-message-success" role="status">
            {location.state.message}
          </p>
        )}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              autoComplete="username"
              name="username"
              onChange={updateField}
              required
              value={credentials.username}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              name="password"
              onChange={updateField}
              required
              type="password"
              value={credentials.password}
            />
          </label>
          {error && (
            <p className="form-message form-message-error" role="alert">
              {error}
            </p>
          )}
          <button className="button button-primary" disabled={loading} type="submit">
            {loading ? "Signing in…" : "Login"}
          </button>
        </form>
        <p className="auth-switch">
          Need an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </section>
  );
}

export default LoginPage;
