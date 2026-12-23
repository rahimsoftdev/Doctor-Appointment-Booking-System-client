"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { fetchCurrentUser, logoutAccount } from "@/lib/api";

const AuthContext = createContext(null);

const emptySubscribe = () => () => { };
const getHydratedSnapshot = () => true;
const getServerHydratedSnapshot = () => false;

// Provides authenticated user state across Navbar, Auth pages, and Dashboards
export function AuthProvider({ children }) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getHydratedSnapshot,
    getServerHydratedSnapshot
  );
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    setIsAuthLoading(true);
    try {
      const data = await fetchCurrentUser();
      setUser(data?.user || null);
      return data?.user || null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      try {
        const data = await fetchCurrentUser();
        if (!active) return;
        setUser(data?.user || null);
      } catch {
        if (!active) return;
        setUser(null);
      } finally {
        if (active) {
          setIsAuthLoading(false);
        }
      }
    }

    loadCurrentUser();

    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAccount();
    } catch {
      // Clear local auth state even if the session cookie already expired
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAuthLoading: !isHydrated || isAuthLoading,
        setUser,
        refreshAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
