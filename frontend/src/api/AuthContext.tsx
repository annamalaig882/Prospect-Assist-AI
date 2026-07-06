import type React from "react";
import { createContext, useContext, useMemo, useState } from "react";
import { api } from "../api/client";

type Admin = { id: string; name: string; email: string };
type AuthContextValue = { admin: Admin | null; login: (email: string, password: string) => Promise<void>; logout: () => void };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(() => {
    const raw = localStorage.getItem("prospect_admin");
    return raw ? JSON.parse(raw) : null;
  });

  const value = useMemo(() => ({
    admin,
    async login(email: string, password: string) {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("prospect_admin_token", data.token);
      localStorage.setItem("prospect_admin", JSON.stringify(data.admin));
      setAdmin(data.admin);
    },
    logout() {
      localStorage.removeItem("prospect_admin_token");
      localStorage.removeItem("prospect_admin");
      setAdmin(null);
    }
  }), [admin]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

