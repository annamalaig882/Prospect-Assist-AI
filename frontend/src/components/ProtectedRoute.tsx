import type React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../api/AuthContext";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { admin } = useAuth();
  return admin ? <>{children}</> : <Navigate to="/admin/login" replace />;
}

