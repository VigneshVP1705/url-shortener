
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const navigationItems = [
    {
      label: "Overview",
      path: "/dashboard",
      icon: "◫",
    },
    {
      label: "My URLs",
      path: "/dashboard/urls",
      icon: "🔗",
    },
    {
      label: "Analytics",
      path: "/dashboard/analytics",
      icon: "▥",
    },
    {
      label: "Settings",
      path: "/dashboard/settings",
      icon: "⚙",
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">S</span>
        <span>Shortly</span>
      </div>

      <nav className="sidebar-navigation">
        <p className="sidebar-section-label">WORKSPACE</p>

        {navigationItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/dashboard"}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>URL Shortener</p>
        <span>Manage your links efficiently</span>
      </div>
    </aside>
  );
};

export default Sidebar;
