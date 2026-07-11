import { createContext, useCallback, useEffect, useState } from "react";
import * as authService from "@/services/authService";
import { getToken, setToken as persistToken, clearToken } from "@/utils/tokenStorage";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const hydrate = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const me = await authService.getMe();
      setUser(me);
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Raised by apiClient's response interceptor on any 401 — a single place
  // to react to "the token this tab is holding is no longer valid",
  // whether that happened here or a request made from anywhere else in the app.
  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener("dataviz:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("dataviz:unauthorized", handleUnauthorized);
  }, []);

  const login = useCallback(async ({ email, password, remember = true }) => {
    const data = await authService.login({ email, password });
    persistToken(data.token, remember);
    const me = await authService.getMe();
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async ({ name, email, password, remember = true }) => {
    const data = await authService.register({ name, email, password });
    persistToken(data.token, remember);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearToken();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refresh: hydrate,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
