import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/auth/ProtectedRoute";
import { AdminRoute } from "@/auth/AdminRoute";
import { AppShell } from "@/components/layout/AppShell";
import { LoginPage } from "@/pages/LoginPage";
import { HomePage } from "@/pages/HomePage";
import { KioskPage } from "@/pages/KioskPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { PresetsPage } from "@/pages/PresetsPage";
import { PresetEditPage } from "@/pages/PresetEditPage";
import { WeeklySchedulePage } from "@/pages/WeeklySchedulePage";
import { MediaPage } from "@/pages/MediaPage";
import { ControlsPage } from "@/pages/ControlsPage";
import { UsersPage } from "@/pages/UsersPage";
import { LogsPage } from "@/pages/LogsPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<HomePage />} />
      <Route path="/kiosk" element={<KioskPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="presets" element={<PresetsPage />} />
        <Route path="presets/:id" element={<PresetEditPage />} />
        <Route path="schedule" element={<WeeklySchedulePage />} />
        <Route path="media" element={<MediaPage />} />
        <Route path="controls" element={<ControlsPage />} />
        <Route path="logs" element={<LogsPage />} />
        <Route
          path="users"
          element={
            <AdminRoute>
              <UsersPage />
            </AdminRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
