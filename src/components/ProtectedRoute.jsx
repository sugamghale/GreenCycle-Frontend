import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Logged in, but wrong role for this page — send them to their own home.
    const fallback =
      user.role === "admin"
        ? "/admin"
        : user.role === "collector"
        ? "/collector"
        : "/request-pickup";
    return <Navigate to={fallback} replace />;
  }

  return children;
}