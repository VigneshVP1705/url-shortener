
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../app/store";
import { logout } from "../../features/auth/authSlice";
import ThemeToggle from "../common/ThemeToggle";
import { useTheme } from "../../hooks/useThemeContext";

const DashboardHeader = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state: RootState) => state.auth.user);
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <header className="dashboard-header">
      <div className="header-title">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.name || "User"}</p>
      </div>

      <div className="header-actions">
        <ThemeToggle theme={theme} onToggle={toggleTheme} />

        <div className="header-user">
          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <span>{user?.name || "User"}</span>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default DashboardHeader;
