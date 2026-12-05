
import { useState, type FormEvent } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useTheme } from "../hooks/useThemeContext";
import { loginUser } from "../services/auth.service";
import { useAppDispatch } from "../app/hooks";
import { setCredentials } from "../features/auth/authSlice";
import ThemeToggle from "../components/common/ThemeToggle";
import type {ApiError} from "../services/api"
import "../styles/login.css";

function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
const location = useLocation();
const successMessage = location.state?.message ;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
const [showPassword, setShowPassword] = useState(false);
 const { theme, toggleTheme } = useTheme();
const [rememberMe, setRememberMe] = useState(false);



  

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await loginUser({ email, password });

      dispatch(
        setCredentials({
          user: response.user,
          token: response.token,
        })
      );

      navigate("/dashboard");
    } catch (error: unknown) {
  const apiError = error as ApiError;

  setError(apiError.message || "Login failed. Please try again.");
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
          <h1>Short links.<br />Smarter connections.</h1>
          <p>
            Manage your links, simplify sharing and
            keep everything organized in one place.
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
          <h2>Welcome back</h2>

          <p className="login-subtitle">
            Sign in to access your URL workspace.
          </p>

          <form onSubmit={handleLogin}>
            {successMessage && (
  <div className="success-message" role="status">
    {successMessage}
  </div>
)}
            <div className="login-field">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

          <div className="login-field">
  <label htmlFor="password">Password</label>

  <div className="password-input-wrapper">
    <input
      id="password"
      type={showPassword ? "text" : "password"}
      placeholder="Enter your password"
      value={password}
      onChange={(event) => setPassword(event.target.value)}
      required
    />

    <button
      type="button"
      className="password-toggle"
      onClick={() => setShowPassword((current) => !current)}
    >
      {showPassword ? "Hide" : "Show"}
    </button>
  </div>
</div>
            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

<div className="login-options">
  <label className="remember-me">
    <input
      type="checkbox"
      checked={rememberMe}
      onChange={(event) => setRememberMe(event.target.checked)}
    />
    <span>Remember me</span>
  </label>

  <a href="#" onClick={(event) => event.preventDefault()}>
    Forgot password?
  </a>
</div>
            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

         <p className="login-bottom-text">
  Don't have an account?{" "}
  <Link to="/register">Create an account</Link>
</p>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
