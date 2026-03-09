import React, { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";

const AuthContext = createContext(null);

const STORAGE_KEYS = {
  accessToken: "accessToken",
  refreshToken: "refreshToken",
  user: "user",
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);

  useEffect(() => {
    const a = localStorage.getItem(STORAGE_KEYS.accessToken);
    const r = localStorage.getItem(STORAGE_KEYS.refreshToken);
    const u = localStorage.getItem(STORAGE_KEYS.user);
    if (a) setAccessToken(a);
    if (r) setRefreshToken(r);
    if (u) {
      try {
        setUser(JSON.parse(u));
      } catch (e) {
        setUser(null);
      }
    }
  }, []);

  function persistTokens({ accessToken: a, refreshToken: r, user: u }) {
    if (a) {
      setAccessToken(a);
      localStorage.setItem(STORAGE_KEYS.accessToken, a);
    }
    if (r) {
      setRefreshToken(r);
      localStorage.setItem(STORAGE_KEYS.refreshToken, r);
    }
    if (u) {
      setUser(u);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(u));
    }
  }

  async function signIn(credentials) {
    const data = await authApi.signin(credentials);
    // Expecting { accessToken, refreshToken, user }
    persistTokens(data);
    return data;
  }

  async function signUp(credentials) {
    const data = await authApi.signup(credentials);
    // Backend may return user or tokens; don't assume signin automatically
    return data;
  }

  async function signOut() {
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch (e) {
      // ignore error on logout
      console.warn("logout error", e.message);
    }
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_KEYS.accessToken);
    localStorage.removeItem(STORAGE_KEYS.refreshToken);
    localStorage.removeItem(STORAGE_KEYS.user);
  }

  // utility used by social/OAuth callbacks to inject tokens provided by the
  // backend without going through the username/password signIn flow.
  function setAuthData(data) {
    persistTokens(data);
    return data;
  }

  async function tryRefresh() {
    if (!refreshToken) return null;
    try {
      const data = await authApi.refreshToken(refreshToken);
      // expecting { accessToken }
      if (data.accessToken) {
        persistTokens({ accessToken: data.accessToken });
        return data.accessToken;
      }
      return null;
    } catch (e) {
      console.warn("refresh failed", e.message);
      await signOut();
      return null;
    }
  }

  const value = {
    user,
    accessToken,
    refreshToken,
    signIn,
    signUp,
    signOut,
    tryRefresh,
    setAuthData, // for OAuth callback handlers
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export default AuthContext;
