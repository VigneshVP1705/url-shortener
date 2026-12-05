
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {useTheme} from "../hooks/useThemeContext"
import { registerUser } from "../services/auth.service";
import ThemeToggle from "../components/common/ThemeToggle";
import "../styles/login.css";
import type { ApiError } from "../services/api";

function RegisterPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await registerUser({ name, email, password });

      navigate("/login", {
        state: { message: "Account created successfully. Please sign in." },
      });
    } catch (error: unknown) {
  const apiError = error as ApiError;
  setError(apiError.message || "Registration failed. Please try again.");
} finally {
  setLoading(false);
} 
  };

  return (
    <div className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand">
          LINK<span>LY</span>
        </div>

        <div className="login-brand-content">
          <h1>One workspace.<br />All your links.</h1>
          <p>
            Create an account and start managing your
            shortened URLs in one place.
          </p>
        </div>

        <div className="login-brand-footer">
          © 2026 Linkly. All rights reserved.
        </div>

        <div className="login-brand-decoration" />
      </section>

      <section className="login-form-panel">
       <div className="login-theme-control">
          <ThemeToggle
            theme={theme}
            onToggle={toggleTheme}
          />
        </div>
        <div className="login-card">
          <h2>Create account</h2>

          <p className="login-subtitle">
            Get started with your URL workspace.
          </p>

          <form onSubmit={handleRegister}>
            <div className="login-field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
              />
            </div>

            <div className="login-field">
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                id="confirm-password"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </div>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="login-bottom-text">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default RegisterPage;
