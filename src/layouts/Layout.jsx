// src/layouts/Layout.jsx
// Reusable master template for GreenCycle pages.
// Composes a sticky Navbar, a dynamic Content Canvas, and a pinned Footer in a
// full-height flex column so the footer stays pinned on short pages.

// Center navigation links rendered in the Navbar.
const NAV_LINKS = [
  'Home',
  'Request Pickup',
  'Track Request',
  'Login',
  'Admin Panel',
  'Collector Panel',
]

// Global navigation bar: Deep Forest Green, sticky to the top of the viewport,
// using the Body_Font. Three-zone flex row: brand (left), nav links (center),
// and Sign In / Request Pickup actions (right).
function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-deep-forest-green text-white font-body">
      <nav className="flex items-center justify-between px-6 py-4">
        {/* Left: brand */}
        <a
          href="#" 
          className="text-xl font-semibold transition-colors hover:text-eco-green"
        >
          GreenCycle
        </a>

        {/* Center: navigation links */}
        <ul className="flex items-center gap-6">
          {NAV_LINKS.map((label) => (
            <li key={label}>
              <a
                href="#"
                className="transition-colors hover:text-eco-green"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right: actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="transition-colors hover:text-eco-green"
          >
            Sign In
          </button>
          <button
            type="button"
            className="bg-eco-green text-deep-forest-green font-medium rounded px-4 py-2 transition-colors hover:bg-eco-green/90"
          >
            Request Pickup
          </button>
        </div>
      </nav>
    </header>
  )
}

// Global footer: Deep Forest Green background, Body_Font, centered copyright text.
function Footer() {
  return (
    <footer className="bg-deep-forest-green text-white font-body text-center px-6 py-6">
      © 2026 GreenCycle. All Rights Reserved.
    </footer>
  )
}

export default function Layout({ pageTitle, children }) {
  return (
    <div className="min-h-screen flex flex-col font-body bg-soft-cream">
      <Navbar />

      <main className="flex-grow bg-soft-cream px-6 py-10">
        <h1 className="font-heading text-deep-forest-green text-4xl font-semibold">
          Welcome
        </h1>
        <div className="font-body mt-6">{children}</div>
      </main>

      {/* Footer region */}
      <Footer />
    </div>
  )
}
