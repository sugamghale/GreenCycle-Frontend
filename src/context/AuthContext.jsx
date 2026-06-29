import { createContext, useContext, useState } from "react";
import axios from "axios";

const AuthContext = createContext(null);
const API_BASE_URL = "/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loginError, setLoginError] = useState("");

  async function login(credentials) {
    try {
      // Get the string typed in the input box
      const rawUsername = credentials.username || credentials.email || "";

      // 🚀 THE CRITICAL ALIGNMENT: Send it as 'email' because Flask expects 'email'
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: rawUsername.trim(), // 👈 Changed from 'username' to 'email'
        password: credentials.password,
      });

      const { access_token, user: userData } = response.data;

      // Normalize role: backend uses "customer" but frontend uses "resident"
      const normalizedRole =
        userData?.role === "customer" || userData?.user_type === "customer"
          ? "resident"
          : userData?.role || userData?.user_type || credentials.userType;

      const normalizedUser = {
        ...userData,
        role: normalizedRole,
      };

      // Save token and state
      localStorage.setItem("token", access_token);
      setUser(normalizedUser);
      setLoginError("");

      return {
        success: true,
        role: normalizedRole,
      };
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Invalid username or password.";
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
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }

  return (
    <AuthContext.Provider
      value={{ user, login, logout, updateProfile, loginError, setLoginError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
