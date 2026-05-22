import { createContext, useContext, useEffect, useMemo, useState } from "react";
import apiClient from "../api/apiClient";
import { dashboardPathByRole } from "../utils/constants";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const response = await apiClient.get("/auth/me");
      setUser(response.data.user);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (payload) => {
    const response = await apiClient.post("/auth/login", payload);
    setUser(response.data.user);
    return response.data;
  };

  const register = async (payload) => {
    const response = await apiClient.post("/auth/register", payload);
    return response.data;
  };

  const logout = async () => {
    await apiClient.post("/auth/logout");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      dashboardPath: user ? dashboardPathByRole[user.role] || "/" : "/login",
      login,
      register,
      logout,
      refreshUser,
      hasRole: (roles) => Boolean(user) && roles.includes(user.role),
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
