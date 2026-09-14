import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loginAuthLoginPost, meAuthMeGet } from "@/api/generated";
import type { UserResponse } from "@/api/generated/schemas";
import { clearTokens, getAccessToken, isAuthenticated, setTokens } from "@/auth/authStorage";

interface AuthContextValue {
  user: UserResponse | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!isAuthenticated()) {
      setUser(null);
      return;
    }
    const res = await meAuthMeGet();
    if (res.status === 200) {
      setUser(res.data);
    } else {
      clearTokens();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      if (getAccessToken()) {
        await refreshUser();
      }
      setIsLoading(false);
    };
    void init();
  }, [refreshUser]);

  const login = useCallback(async (username: string, password: string) => {
    const res = await loginAuthLoginPost({ username, password });
    if (res.status !== 200) {
      throw new Error("Invalid username or password");
    }
    setTokens(res.data.access_token, res.data.refresh_token);
    await refreshUser();
  }, [refreshUser]);

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isLoggedIn: user !== null,
      login,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
