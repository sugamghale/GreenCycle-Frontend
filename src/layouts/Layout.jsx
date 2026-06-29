import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

// Links shown depend on auth state and role.
function getNavLinks(user) {
  if (!user) {
    // Not logged in — public marketing nav
    return [
      { label: "Home", to: "/" },
      { label: "About", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Blogs", to: "/blogs" },
      { label: "Team", to: "/team" },
    ];
  }
  if (user.role === "admin") {
    return [
      { label: "Home", to: "/" },
      { label: "Admin Panel", to: "/admin" },
    ];
  }
  if (user.role === "collector") {
    return [
      { label: "Home", to: "/" },
      { label: "Collector Panel", to: "/collector" },
    ];
  }
  // resident / customer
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

  const navLinks = getNavLinks(user);
  const isActive = (to) => location.pathname === to;

  const displayName = user?.fullName || user?.name || user?.username || "User";
  const firstName = displayName.split(" ")[0];

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50 h-16 bg-[#062c1e] border-b border-emerald-900/40">
      <div className="h-full flex items-center justify-between px-6 max-w-7xl mx-auto">
        {/* Brand */}
        <Link to="/" className="font-heading text-xl font-semibold italic text-white">
          Green<span className="text-emerald-400">Cycle</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 font-body">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-4 py-1.5 rounded-full text-sm transition-all duration-200 ${
                isActive(link.to)
                  ? "bg-emerald-700 text-white font-semibold"
                  : "text-emerald-100/80 hover:text-white hover:bg-emerald-900/50"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3 font-body">
          {user ? (
            <>
              <Link
                to="/profile"
                className={`px-4 py-1.5 rounded-full text-sm transition-all duration-200 ${
                  isActive("/profile")
                    ? "bg-emerald-700 text-white font-semibold"
                    : "text-emerald-100/80 hover:text-white hover:bg-emerald-900/50"
                }`}
              >
                {firstName}
              </Link>
              <button
                onClick={handleLogout}
                className="px-5 py-1.5 rounded-full bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-5 py-1.5 rounded-full border border-emerald-700/60 text-emerald-100 text-sm font-medium hover:bg-emerald-900/50 hover:border-emerald-600 transition-all duration-200"
              >
                Sign In
              </Link>
              <Link
                to="/request-pickup"
                className="px-5 py-1.5 rounded-full bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors"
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
        <div className="md:hidden bg-[#062c1e] border-t border-emerald-900/40 px-4 py-3 space-y-1 font-body">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-2.5 rounded-lg text-sm ${
                isActive(link.to)
                  ? "bg-emerald-700 text-white font-semibold"
                  : "text-emerald-100/80 hover:bg-emerald-900/50"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user && (
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-2.5 rounded-lg text-sm ${
                isActive("/profile")
                  ? "bg-emerald-700 text-white font-semibold"
                  : "text-emerald-100/80 hover:bg-emerald-900/50"
              }`}
            >
              Profile
            </Link>
          )}

          <div className="flex gap-2 pt-3">
            {user ? (
              <button
                onClick={handleLogout}
                className="flex-1 text-center px-4 py-2 rounded-full bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500"
              >
                Logout
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2 rounded-full border border-emerald-700/60 text-emerald-100 text-sm hover:bg-emerald-900/50"
                >
                  Sign In
                </Link>
                <Link
                  to="/request-pickup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2 rounded-full bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500"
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
  const navLinks = getNavLinks(user);

  return (
    <footer className="bg-[#041f15] border-t border-emerald-900/30 text-emerald-100">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <p className="font-heading text-lg font-semibold italic text-white mb-3">
            Green<span className="text-emerald-400">Cycle</span>
          </p>
          <p className="font-body text-sm text-emerald-300/70 leading-relaxed">
            Smarter waste management and recycling for Kathmandu Valley.
          </p>
        </div>

        <div>
          <p className="font-body text-xs uppercase tracking-wider text-emerald-500/80 font-semibold mb-4">
            Navigate
          </p>
          <ul className="space-y-2.5 font-body text-sm">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-emerald-200/70 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-body text-xs uppercase tracking-wider text-emerald-500/80 font-semibold mb-4">
            Account
          </p>
          <ul className="space-y-2.5 font-body text-sm">
            {user ? (
              <li>
                <Link
                  to="/profile"
                  className="text-emerald-200/70 hover:text-white transition-colors"
                >
                  My Profile
                </Link>
              </li>
            ) : (
              <li>
                <Link
                  to="/login"
                  className="text-emerald-200/70 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <p className="font-body text-xs uppercase tracking-wider text-emerald-500/80 font-semibold mb-4">
            Contact
          </p>
          <ul className="space-y-2.5 font-body text-sm text-emerald-200/70">
            <li>Kathmandu, Nepal</li>
            <li>hello@greencycle.np</li>
            <li>+977-1-4XXXXXX</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-emerald-900/30 px-6 py-5 text-center">
        <p className="font-body text-xs text-emerald-500/60">
          © {year} GreenCycle. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
