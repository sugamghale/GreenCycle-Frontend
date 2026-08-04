import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const AuthContext = createContext(null);
const API_BASE_URL = "/api";

function normalizeUser(userData, fallbackRole) {
  const role = userData?.role || userData?.user_type || fallbackRole;
  const fullName =
    userData?.fullName || userData?.name || userData?.username || "User";

  return {
    ...userData,
    fullName,
    role: role === "customer" ? "resident" : role,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loginError, setLoginError] = useState("");
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem("token");

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${API_BASE_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(normalizeUser(response.data));
      } catch {
        // A missing, expired, or invalid token cannot be restored.
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function login(credentials) {
    try {
      const email = credentials.email || "";
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: email.trim(),
        password: credentials.password,
        user_type: credentials.userType,
      });

      const { access_token, user: userData } = response.data;
      const normalizedUser = normalizeUser(userData, credentials.userType);

      localStorage.setItem("token", access_token);
      setUser(normalizedUser);
      setLoginError("");

      return {
        success: true,
        role: normalizedUser.role,
      };
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Invalid email or password.";
      setLoginError(errorMsg);
      return { success: false };
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
    setLoginError("");
  }

  function updateProfile(updates) {
    setUser((previousUser) => {
      if (!previousUser) return previousUser;

      const mergedUser = { ...previousUser, ...updates };
      const includesNameChange = [
        "fullName",
        "name",
        "first_name",
        "last_name",
      ].some((field) => field in updates);

      if (!includesNameChange) {
        return normalizeUser(mergedUser, previousUser.role);
      }

      const fullName =
        updates.fullName ||
        updates.name ||
        [mergedUser.first_name, mergedUser.last_name]
          .filter(Boolean)
          .join(" ") ||
        mergedUser.username ||
        "User";

      return normalizeUser({ ...mergedUser, fullName }, previousUser.role);
    });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        updateProfile,
        loginError,
        setLoginError,
        authLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// This hook intentionally shares the context module with its provider.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
