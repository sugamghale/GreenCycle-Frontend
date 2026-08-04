import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail as Facebook, Menu, Phone as Instagram, MapPin, MapPin as Linkedin, Mail, Phone, Recycle, Recycle as Twitter, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

function getNavLinks(user) {
  if (!user) {
    return [
      { label: "Home", to: "/" },
      { label: "About", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Blogs", to: "/blogs" },
      { label: "Team", to: "/team" },
    ];
  }
  if (user.role === "admin") return [{ label: "Home", to: "/" }, { label: "Admin Panel", to: "/admin" }];
  if (user.role === "collector") return [{ label: "Home", to: "/" }, { label: "Collector Panel", to: "/collector" }];
  return [{ label: "Home", to: "/" }, { label: "Dashboard", to: "/dashboard" }, { label: "Request Pickup", to: "/request-pickup" }, { label: "Track Request", to: "/track-request" }];
}

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2 font-heading text-xl font-semibold italic text-[#07523d]" aria-label="GreenCycle home">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-100 text-[#009b67]"><Recycle className="h-4 w-4" /></span>
      <span>Green<span className="text-[#009b67]">Cycle</span></span>
    </Link>
  );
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

  const navClass = (to) => `rounded-full px-5 py-2 text-sm transition ${
    isActive(to)
      ? "bg-emerald-50 font-semibold text-[#009b67]"
      : "text-slate-600 hover:bg-emerald-50 hover:text-[#009b67]"
  }`;

  return (
    <header className="sticky top-0 z-50 bg-white/85 px-4 pt-3 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between rounded-2xl bg-white px-5 shadow-[0_5px_16px_rgba(7,60,42,0.09)] sm:px-6">
        <Brand />

        <nav className="hidden items-center gap-1 font-body lg:flex">
          {navLinks.map((link) => <Link key={link.to} to={link.to} className={navClass(link.to)}>{link.label}</Link>)}
        </nav>

        <div className="hidden items-center gap-2 font-body lg:flex">
          {user ? <>
            <Link to="/profile" className={navClass("/profile")}>{firstName}</Link>
            <button onClick={handleLogout} className="rounded-full bg-[#009b67] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00875a]">Logout</button>
          </> : <>
            <Link to="/login" className="rounded-full border border-emerald-100 px-6 py-2.5 text-sm font-medium text-[#174e3c] transition hover:border-emerald-300 hover:bg-emerald-50">Sign In</Link>
            <Link to="/request-pickup" className="rounded-full bg-[#009b67] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00875a]">Request Pickup</Link>
          </>}
        </div>

        <button type="button" onClick={() => setMobileOpen((value) => !value)} className="text-[#07523d] lg:hidden" aria-label="Toggle menu">{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>

      {mobileOpen && <div className="mx-3 mt-1.5 space-y-1 rounded-xl border border-emerald-100 bg-white p-3 font-body shadow-lg sm:mx-4">
        {navLinks.map((link) => <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className={`block ${navClass(link.to)}`}>{link.label}</Link>)}
        {user ? <button onClick={handleLogout} className="mt-2 w-full rounded-full bg-[#009b67] px-4 py-2 text-xs font-semibold text-white">Logout</button> : <div className="flex gap-2 pt-2"><Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full border border-emerald-200 px-4 py-2 text-center text-xs text-[#174e3c]">Sign In</Link><Link to="/request-pickup" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full bg-[#009b67] px-4 py-2 text-center text-xs font-semibold text-white">Request Pickup</Link></div>}
      </div>}
    </header>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  const { user } = useAuth();
  const navLinks = getNavLinks(user);

  return (
    <footer className="relative overflow-hidden bg-[#034c39] text-emerald-50">
      <div className="pointer-events-none absolute -bottom-24 -right-8 h-52 w-52 rounded-full border-[34px] border-emerald-300/10" />
      <div className="relative mx-auto grid max-w-[1180px] grid-cols-1 gap-9 px-6 py-11 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.75fr_1fr] lg:gap-12">
        <div>
          <div className="flex items-center gap-1.5 font-heading text-lg font-semibold italic text-white"><span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"><Recycle className="h-3.5 w-3.5" /></span>Green<span className="text-emerald-300">Cycle</span></div>
          <p className="mt-3 max-w-[190px] font-body text-xs leading-5 text-emerald-100/75">Smarter waste management and recycling for Kathmandu Valley.</p>
          <div className="mt-5 flex gap-2">{[Facebook, Instagram, Twitter, Linkedin].map((Icon, index) => <a key={index} href="#social" aria-label="GreenCycle social link" className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-emerald-100 transition hover:bg-emerald-400/20"><Icon className="h-3.5 w-3.5" /></a>)}</div>
        </div>
        <div>
          <p className="font-body text-[0.6rem] font-bold uppercase tracking-wide text-emerald-200">Navigate</p>
          <ul className="mt-4 space-y-2 font-body text-xs text-emerald-50/85">{navLinks.map((link) => <li key={link.to}><Link to={link.to} className="transition hover:text-emerald-300">{link.label}</Link></li>)}</ul>
        </div>
        <div>
          <p className="font-body text-[0.6rem] font-bold uppercase tracking-wide text-emerald-200">Account</p>
          <ul className="mt-4 space-y-2 font-body text-xs text-emerald-50/85"><li><Link to={user ? "/profile" : "/login"} className="transition hover:text-emerald-300">{user ? "My Profile" : "Sign In"}</Link></li></ul>
        </div>
        <div>
          <p className="font-body text-[0.6rem] font-bold uppercase tracking-wide text-emerald-200">Contact</p>
          <ul className="mt-4 space-y-2.5 font-body text-xs text-emerald-50/85"><li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-emerald-300" /> Kathmandu, Nepal</li><li className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-emerald-300" /> hello@greencycle.np</li><li className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-emerald-300" /> +977 98XXXXXXX</li></ul>
        </div>
      </div>
      <div className="relative mx-auto max-w-[1180px] border-t border-white/10 px-6 py-4 text-center font-body text-[0.6rem] text-emerald-100/55">© {year} GreenCycle. All rights reserved.</div>
    </footer>
  );
}

export default function Layout({ children }) {
  return <div className="flex min-h-screen flex-col bg-[#fdfefd]"><Navbar /><main className="flex-1">{children}</main><Footer /></div>;
}
