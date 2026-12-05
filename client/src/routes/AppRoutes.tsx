import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import DashboardLayout from "../components/layout/DashboardLayout";
import DashboardPage from "../pages/DashboardPage";
import ProtectedRoute from "../components/ProtectedRoute";
import MyUrlsPage from "../pages/MyUrlsPage";
import UrlAnalyticsPage from "../pages/UrlAnalyticsPage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="urls" element={<MyUrlsPage />} />

          <Route path="analytics" element={<h2>Analytics - Coming Soon</h2>} />

          <Route
            path="urls/:shortCode/analytics"
            element={<UrlAnalyticsPage />}
          />

          <Route path="settings" element={<h2>Settings - Coming Soon</h2>} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;
