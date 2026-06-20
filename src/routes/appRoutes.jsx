import { Route, Routes } from "react-router-dom";
import Layout from "../layouts/Layout.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";

import Home from "../pages/Home.jsx";
import RequestPickup from "../pages/RequestPickup.jsx";
import TrackRequest from "../pages/TrackRequest.jsx";
import GreenCycleLogin from "../pages/GreenCycleLogin.jsx";
import Profile from "../pages/Profile.jsx";
import AdminPanel from "../pages/AdminPanel.jsx";
import CollectorPanel from "../pages/CollectorPanel.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Full-bleed pages — no shared navbar/footer */}
      <Route path="/login" element={<GreenCycleLogin />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminPanel />
          </ProtectedRoute>
        }
      />
      <Route
        path="/collector"
        element={
          <ProtectedRoute allowedRoles={["collector"]}>
            <CollectorPanel />
          </ProtectedRoute>
        }
      />

      {/* Pages that share the public Layout (navbar + footer) */}
      <Route path="/" element={<Layout><Home /></Layout>} />
      <Route
        path="/request-pickup"
        element={
          <Layout>
            <ProtectedRoute allowedRoles={["resident"]}>
              <RequestPickup />
            </ProtectedRoute>
          </Layout>
        }
      />
      <Route
        path="/track-request"
        element={
          <Layout>
            <ProtectedRoute allowedRoles={["resident"]}>
              <TrackRequest />
            </ProtectedRoute>
          </Layout>
        }
      />
      <Route
        path="/profile"
        element={
          <Layout>
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          </Layout>
        }
      />
    </Routes>
  );
}