import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

// Links shown depend on role. Logged-out / resident see the public set.
function getNavLinks(role) {
  if (role === "admin") {
    return [
      { label: "Home", to: "/" },
      { label: "Admin Panel", to: "/admin" },
    ];
  }
  if (role === "collector") {
    return [
      { label: "Home", to: "/" },
      { label: "Collector Panel", to: "/collector" },
    ];
  }
  // resident or logged-out
  return [
    { label: "Home", to: "/" },
    { label: "Request Pickup", to: "/request-pickup" },
    { label: "Track Request", to: "/track-request" },
  ];
}

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = getNavLinks(user?.role);
  const isActive = (to) => location.pathname === to;

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50 h-16 bg-emerald-950 border-b border-emerald-900">
      <div className="h-full flex items-center justify-between px-6 max-w-7xl mx-auto">
        <Link to="/" className="text-xl font-bold italic text-white">
          Green<span className="text-emerald-400">Cycle</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                isActive(link.to)
                  ? "bg-emerald-700 text-white font-medium"
                  : "text-emerald-100 hover:bg-emerald-900"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/profile"
                className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                  isActive("/profile")
                    ? "bg-emerald-700 text-white font-medium"
                    : "text-emerald-100 hover:bg-emerald-900"
                }`}
              >
                {user.fullName.split(" ")[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-500 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-1.5 rounded-full border border-emerald-700 text-emerald-100 text-sm hover:bg-emerald-900 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/request-pickup"
                className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-500 transition-colors"
              >
                Request Pickup
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden text-emerald-100 hover:text-white"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-emerald-950 border-t border-emerald-900 px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2 rounded-md text-sm ${
                isActive(link.to)
                  ? "bg-emerald-700 text-white font-medium"
                  : "text-emerald-100 hover:bg-emerald-900"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user && (
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2 rounded-md text-sm ${
                isActive("/profile")
                  ? "bg-emerald-700 text-white font-medium"
                  : "text-emerald-100 hover:bg-emerald-900"
              }`}
            >
              Profile
            </Link>
          )}

          <div className="flex gap-2 pt-2">
            {user ? (
              <button
                onClick={handleLogout}
                className="flex-1 text-center px-4 py-1.5 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-500"
              >
                Logout
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-1.5 rounded-full border border-emerald-700 text-emerald-100 text-sm hover:bg-emerald-900"
                >
                  Sign In
                </Link>
                <Link
                  to="/request-pickup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-1.5 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-500"
                >
                  Request Pickup
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  const { user } = useAuth();
  const navLinks = getNavLinks(user?.role);

  return (
    <footer className="bg-emerald-950 border-t border-emerald-900 text-emerald-100">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <p className="text-lg font-bold italic text-white mb-2">
            Green<span className="text-emerald-400">Cycle</span>
          </p>
          <p className="text-sm text-emerald-300 leading-relaxed">
            Smarter waste management and recycling for Kathmandu Valley.
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-emerald-500 font-medium mb-3">
            Navigate
          </p>
          <ul className="space-y-2 text-sm">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-emerald-200 hover:text-white transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-emerald-500 font-medium mb-3">
            Account
          </p>
          <ul className="space-y-2 text-sm">
            {user ? (
              <li>
                <Link to="/profile" className="text-emerald-200 hover:text-white transition-colors">
                  My Profile
                </Link>
              </li>
            ) : (
              <li>
                <Link to="/login" className="text-emerald-200 hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-emerald-500 font-medium mb-3">
            Contact
          </p>
          <ul className="space-y-2 text-sm text-emerald-200">
            <li>Kathmandu, Nepal</li>
            <li>hello@greencycle.np</li>
            <li>+977-1-4XXXXXX</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-emerald-900 px-6 py-4 text-center text-xs text-emerald-400">
        © {year} GreenCycle. All rights reserved.
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}