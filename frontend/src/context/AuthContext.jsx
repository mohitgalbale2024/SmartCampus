import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";
import AuthContext from "./authContext";

const SESSION_KEY = "smartcampus.auth.session";

const readStoredSession = () => {
  const storedSession = sessionStorage.getItem(SESSION_KEY);
  if (!storedSession) {
    return null;
  }

  try {
    const session = JSON.parse(storedSession);
    if (typeof session.token === "string" && session.user?.id) {
      return session;
    }
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }

  sessionStorage.removeItem(SESSION_KEY);
  return null;
};

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(readStoredSession);

  const saveSession = useCallback((data) => {
    if (!data?.token || !data.user?.id) {
      throw new Error("The server returned an invalid authentication response.");
    }

    const nextSession = { token: data.token, user: data.user };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession;
  }, []);

  const register = useCallback(
    async (credentials) => {
      const response = await apiRequest("/auth/register", {
        method: "POST",
        body: credentials,
      });
      return saveSession(response.data);
    },
    [saveSession]
  );

  const login = useCallback(
    async (credentials) => {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: credentials,
      });
      return saveSession(response.data);
    },
    [saveSession]
  );

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } finally {
      setSession(null);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("smartcampus:unauthorized", logout);
    return () => {
      window.removeEventListener("smartcampus:unauthorized", logout);
    };
  }, [logout]);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.token),
      register,
      login,
      logout,
    }),
    [session, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
