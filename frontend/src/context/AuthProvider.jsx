import { useCallback, useMemo, useState } from "react";
import AuthContext from "./AuthContext.jsx";
import { apiClient, getApiErrorMessage } from "../config/api.js";

const TOKEN_KEY = "ulta_access_token";
const USER_KEY = "ulta_user";

function readStoredAuth() {
  const token = window.localStorage.getItem(TOKEN_KEY);
  const serializedUser = window.localStorage.getItem(USER_KEY);

  if (!token || !serializedUser) {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    return { token: null, user: null };
  }

  try {
    const user = JSON.parse(serializedUser);
    if (
      !user ||
      typeof user.username !== "string" ||
      typeof user.role_id !== "number"
    ) {
      throw new Error("Stored user data is invalid");
    }

    return { token, user };
  } catch {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    return { token: null, user: null };
  }
}

function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const register = useCallback(async (userData) => {
    setLoading(true);
    setError("");
    try {
      const response = await apiClient.post("/auth/register", userData);
      return response.data;
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    setError("");
    try {
      const formData = new URLSearchParams();
      formData.set("username", credentials.username);
      formData.set("password", credentials.password);
      const response = await apiClient.post("/auth/login", formData);
      const { access_token: token, user } = response.data;

      if (!token || !user || typeof user.role_id !== "number") {
        throw new Error("The login response did not include a valid user and token.");
      }

      window.localStorage.setItem(TOKEN_KEY, token);
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
      setAuth({ token, user });
      return user;
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    setAuth({ token: null, user: null });
    setError("");
  }, []);

  const clearError = useCallback(() => setError(""), []);

  const value = useMemo(
    () => ({
      user: auth.user,
      token: auth.token,
      isAuthenticated: Boolean(auth.token && auth.user),
      register,
      login,
      logout,
      loading,
      error,
      clearError,
    }),
    [auth, register, login, logout, loading, error, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
