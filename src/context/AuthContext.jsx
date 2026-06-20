import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Mock user directory — username/password per role.
// In a real app this would be a backend call.
const MOCK_USERS = {
  resident: {
    username: "resident1",
    password: "1234",
    role: "resident",
    fullName: "Anuja Bhattarai",
    phone: "+977 9812345678",
    address: "Baneshwor, Kathmandu",
    email: "resident1@greencycle.np",
  },
  admin: {
    username: "admin1",
    password: "1234",
    role: "admin",
    fullName: "Admin User",
    email: "admin1@greencycle.np",
    department: "Operations",
  },
  collector: {
    username: "collector1",
    password: "1234",
    role: "collector",
    fullName: "Rajan Bhandari",
    email: "collector1@greencycle.np",
    zone: "Kathmandu Valley – Zone 3",
    vehicle: "Collection Truck #07",
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = logged out
  const [loginError, setLoginError] = useState("");

  function login({ userType, username, password }) {
    const candidate = MOCK_USERS[userType];
    if (
      candidate &&
      candidate.username === username.trim() &&
      candidate.password === password
    ) {
      setUser(candidate);
      setLoginError("");
      return { success: true, role: candidate.role };
    }
    setLoginError("Invalid username or password for the selected role.");
    return { success: false };
  }

  function logout() {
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