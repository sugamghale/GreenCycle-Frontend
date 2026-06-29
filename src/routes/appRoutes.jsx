import { Route, Routes } from "react-router-dom";
import Layout from "../layouts/Layout.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";

import Home from "../pages/Home.jsx";
import About from "../pages/About.jsx";
import Contact from "../pages/Contact.jsx";
import Blogs from "../pages/Blogs.jsx";
import Team from "../pages/Team.jsx";
import RequestPickup from "../pages/RequestPickup.jsx";
import TrackRequest from "../pages/TrackRequest.jsx";
import GreenCycleLogin from "../pages/GreenCycleLogin.jsx";
import Register from "../pages/Register.jsx";
import Profile from "../pages/Profile.jsx";
import AdminPanel from "../pages/AdminPanel.jsx";
import CollectorPanel from "../pages/CollectorPanel.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Login page with shared navbar/footer */}
      <Route path="/login" element={<Layout><GreenCycleLogin /></Layout>} />
      <Route path="/register" element={<Layout><Register /></Layout>} />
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
      <Route path="/about" element={<Layout><About /></Layout>} />
      <Route path="/contact" element={<Layout><Contact /></Layout>} />
      <Route path="/blogs" element={<Layout><Blogs /></Layout>} />
      <Route path="/team" element={<Layout><Team /></Layout>} />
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