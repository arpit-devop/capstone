"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

const AuthContext = createContext(null);

const PROTECTED_ROUTES = ["/dashboard", "/reports", "/notifications", "/triage", "/history"];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Load user from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("medipot_user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  // Redirect to login if accessing protected route while unauthenticated
  useEffect(() => {
    if (loading) return;
    if (!user && PROTECTED_ROUTES.some((r) => pathname.startsWith(r))) {
      router.push("/login");
    }
  }, [user, pathname, loading, router]);

  function login(userData) {
    const u = { ...userData, loggedInAt: new Date().toISOString() };
    setUser(u);
    localStorage.setItem("medipot_user", JSON.stringify(u));
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("medipot_user");
    router.push("/");
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
