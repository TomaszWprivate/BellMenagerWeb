import { Navigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { UserRole } from "@/api/generated/schemas";

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (user?.role !== UserRole.admin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
