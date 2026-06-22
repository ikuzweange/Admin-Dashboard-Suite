import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetMe } from "@workspace/api-client-react";

interface Admin {
  id: number;
  username: string;
  createdAt: string;
}

interface AuthContextType {
  admin: Admin | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, admin: Admin) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("camellia_admin_token"),
  );
  const [admin, setAdmin] = useState<Admin | null>(null);
  const queryClient = useQueryClient();

  const { data: meData, isLoading, isError } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    },
  });

  useEffect(() => {
    if (meData) {
      setAdmin(meData);
    }
  }, [meData]);

  useEffect(() => {
    if (isError) {
      setToken(null);
      setAdmin(null);
      localStorage.removeItem("camellia_admin_token");
    }
  }, [isError]);

  function login(newToken: string, newAdmin: Admin) {
    localStorage.setItem("camellia_admin_token", newToken);
    setToken(newToken);
    setAdmin(newAdmin);
  }

  function logout() {
    localStorage.removeItem("camellia_admin_token");
    setToken(null);
    setAdmin(null);
    queryClient.clear();
  }

  return (
    <AuthContext.Provider value={{ admin, token, isLoading: !!token && isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
