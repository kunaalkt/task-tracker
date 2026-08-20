import { useEffect, useState } from "react";

import AuthContext from "./AuthContext";
import * as authApi from "../../api/auth.api";

import {
  setAccessToken as storeAccessToken,
  clearAccessToken,
  setAuthExpiredHandler,
  refreshAccessToken,
} from "../../api/authToken";

export default function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /*
   * Register a callback that Axios can call when
   * the refresh token/session is no longer valid.
   */
  useEffect(() => {
    setAuthExpiredHandler(() => {
      setAccessToken(null);
      setUser(null);
      clearAccessToken();
    });

    return () => {
      setAuthExpiredHandler(null);
    };
  }, []);

  /*
   * Restore the user's session when the app starts.
   *
   * refreshAccessToken() ensures that if another part of
   * the application is already refreshing, we reuse the
   * same refresh request instead of sending another one.
   */
  useEffect(() => {
    async function restoreSession() {
      try {
        const data = await refreshAccessToken(() => authApi.refresh());

        setAccessToken(data.accessToken);
        storeAccessToken(data.accessToken);
        setUser(data.user ?? null);
      } catch {
        setAccessToken(null);
        setUser(null);
        clearAccessToken();
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  /*
   * Login
   */
  async function login(credentials) {
    const data = await authApi.login(credentials);

    setAccessToken(data.accessToken);
    storeAccessToken(data.accessToken);
    setUser(data.user);

    return data;
  }

  /*
   * Register
   */
  async function register(credentials) {
    const data = await authApi.register(credentials);

    setAccessToken(data.accessToken);
    storeAccessToken(data.accessToken);
    setUser(data.user);

    return data;
  }

  /*
   * Logout
   */
  async function logout() {
    try {
      await authApi.logout();
    } finally {
      setAccessToken(null);
      setUser(null);
      clearAccessToken();
    }
  }

  /*
   * Don't render the application until we've finished
   * restoring the existing session.
   */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        user,
        loading,
        isAuthenticated: Boolean(accessToken),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
