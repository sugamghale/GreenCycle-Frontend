import { useState } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Lora:wght@400;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .gc-root {
    font-family: 'Inter', sans-serif;
    background: #f0ede6;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  /* NAV */
  .gc-nav {
    background: #0f2218;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 2rem;
    height: 52px;
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 100;
  }
  .gc-logo {
    font-family: 'Lora', serif;
    font-size: 1.15rem;
    color: #fff;
    letter-spacing: -0.01em;
  }
  .gc-logo span { color: #3d9970; }

  .gc-nav-links {
    display: flex;
    gap: 0.25rem;
    list-style: none;
  }
  .gc-nav-links a {
    color: rgba(255,255,255,0.7);
    text-decoration: none;
    font-size: 0.82rem;
    padding: 0.3rem 0.75rem;
    border-radius: 6px;
    transition: color 0.2s;
  }
  .gc-nav-links a:hover { color: #fff; }
  .gc-nav-links a.active {
    background: #2d7a55;
    color: #fff;
  }
  .gc-nav-actions { display: flex; gap: 0.5rem; align-items: center; }

  .gc-btn-ghost {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.3);
    color: rgba(255,255,255,0.85);
    padding: 0.3rem 0.9rem;
    border-radius: 6px;
    font-size: 0.82rem;
    cursor: pointer;
    transition: border-color 0.2s, color 0.2s;
  }
  .gc-btn-ghost:hover { border-color: #fff; color: #fff; }

  .gc-btn-nav {
    background: #2d7a55;
    border: none;
    color: #fff;
    padding: 0.35rem 1rem;
    border-radius: 6px;
    font-size: 0.82rem;
    cursor: pointer;
    transition: background 0.2s;
  }
  .gc-btn-nav:hover { background: #245f43; }

  /* LAYOUT */
  .gc-page {
    display: flex;
    flex: 1;
    margin-top: 52px;
    min-height: calc(100vh - 52px);
  }

  /* LEFT PANEL */
  .gc-left {
    flex: 0 0 50%;
    background: #0f2218;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1.5rem;
    padding: 3rem;
  }
  .gc-left h1 {
    font-family: 'Lora', serif;
    font-size: 2rem;
    font-weight: 600;
    color: #fff;
    letter-spacing: -0.01em;
  }
  .gc-left p {
    color: rgba(255,255,255,0.55);
    font-size: 0.88rem;
    text-align: center;
    max-width: 340px;
    line-height: 1.65;
  }

  /* RIGHT PANEL */
  .gc-right {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f2eb;
    padding: 3rem 2rem;
  }
  .gc-card {
    width: 100%;
    max-width: 360px;
  }
  .gc-card h2 {
    font-family: 'Lora', serif;
    font-size: 1.75rem;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 0.3rem;
  }
  .gc-subtitle {
    font-size: 0.82rem;
    color: #777;
    margin-bottom: 1.75rem;
  }

  /* FIELD LABEL */
  .gc-field-label {
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: #444;
    text-transform: uppercase;
    margin-bottom: 0.6rem;
    display: block;
  }

  /* USER TYPE */
  .gc-type-group {
    display: flex;
    gap: 0.6rem;
    margin-bottom: 1.4rem;
  }
  .gc-type-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.4rem;
    padding: 0.75rem 0.5rem;
    border: 1.5px solid #d4cfc5;
    border-radius: 10px;
    background: #fff;
    cursor: pointer;
    transition: border-color 0.2s, box-shadow 0.2s;
    font-size: 0.78rem;
    color: #444;
    font-family: 'Inter', sans-serif;
  }
  .gc-type-btn:hover { border-color: #3d9970; }
  .gc-type-btn.selected {
    border-color: #3d9970;
    box-shadow: 0 0 0 3px rgba(61,153,112,0.12);
    color: #1a1a1a;
  }

  /* INPUTS */
  .gc-field-group { margin-bottom: 1.1rem; }
  .gc-input {
    width: 100%;
    padding: 0.65rem 0.85rem;
    border: 1.5px solid #d4cfc5;
    border-radius: 8px;
    background: #fff;
    font-size: 0.88rem;
    color: #1a1a1a;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .gc-input::placeholder { color: #bbb; }
  .gc-input:focus {
    border-color: #3d9970;
    box-shadow: 0 0 0 3px rgba(61,153,112,0.1);
  }

  /* LOGIN BUTTON */
  .gc-btn-login {
    width: 100%;
    padding: 0.78rem;
    background: #2d7a55;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-size: 0.92rem;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: background 0.2s;
    margin-top: 0.4rem;
    letter-spacing: 0.01em;
  }
  .gc-btn-login:hover { background: #245f43; }

  .gc-forgot {
    text-align: center;
    margin-top: 0.9rem;
    font-size: 0.82rem;
  }
  .gc-forgot a { color: #2d7a55; text-decoration: none; }
  .gc-forgot a:hover { text-decoration: underline; }

  .gc-register {
    text-align: center;
    margin-top: 1.4rem;
    padding-top: 1.2rem;
    border-top: 1px solid #d4cfc5;
    font-size: 0.82rem;
    color: #777;
  }
  .gc-register a { color: #2d7a55; font-weight: 600; text-decoration: none; }
  .gc-register a:hover { text-decoration: underline; }
`;

const RecycleIcon = () => (
  <svg width="72" height="72" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 8L52 28H28L40 8Z" fill="#3d9970"/>
    <path d="M28 28L16 48H28V44L36 58H20L8 48L20 28H28Z" fill="#2d7a55"/>
    <path d="M52 28L64 48L52 58H36L44 44V48H56L52 28Z" fill="#4db885"/>
    <path d="M20 48H36L28 60H20V48Z" fill="#3d9970"/>
    <path d="M44 48H60L52 60H44V48Z" fill="#3d9970"/>
  </svg>
);

const ResidentIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <circle cx="13" cy="8" r="4.5" fill="#5b8fcf"/>
    <path d="M4 22c0-5 4-8 9-8s9 3 9 8" stroke="#5b8fcf" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const AdminIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <circle cx="11" cy="8" r="4" fill="#7b6fcf"/>
    <path d="M3 22c0-4.5 3.5-7 8-7" stroke="#7b6fcf" strokeWidth="2" strokeLinecap="round"/>
    <rect x="16" y="13" width="8" height="8" rx="1.5" fill="#7b6fcf" opacity="0.25"/>
    <rect x="16" y="13" width="8" height="8" rx="1.5" stroke="#7b6fcf" strokeWidth="1.5"/>
    <path d="M17.5 16.5h5M17.5 18.5h3.5" stroke="#7b6fcf" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
);

const CollectorIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <rect x="3" y="14" width="20" height="9" rx="2" fill="#4db885" opacity="0.25"/>
    <rect x="3" y="14" width="20" height="9" rx="2" stroke="#4db885" strokeWidth="1.5"/>
    <circle cx="7" cy="20" r="2.5" fill="#2d7a55"/>
    <circle cx="19" cy="20" r="2.5" fill="#2d7a55"/>
    <path d="M3 17h20" stroke="#4db885" strokeWidth="1.2"/>
    <path d="M8 14V10a5 5 0 0 1 10 0v4" stroke="#4db885" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const USER_TYPES = [
  { id: "resident", label: "Resident", Icon: ResidentIcon },
  { id: "admin", label: "Admin", Icon: AdminIcon },
  { id: "collector", label: "Collector", Icon: CollectorIcon },
];

const NAV_LINKS = ["Home", "Request Pickup", "Track Request", "Login", "Admin Panel", "Collector Panel"];

export default function GreenCycleLogin() {
  const [selectedType, setSelectedType] = useState("resident");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    alert(`Logging in as ${selectedType}: ${username}`);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="gc-root">
        {/* NAVBAR */}
        <nav className="gc-nav">
          <div className="gc-logo">Green<span>Cycle</span></div>
          <ul className="gc-nav-links">
            {NAV_LINKS.map((link) => (
              <li key={link}>
                <a href="#" className={link === "Login" ? "active" : ""}>
                  {link}
                </a>
              </li>
            ))}
          </ul>
          <div className="gc-nav-actions">
            <button className="gc-btn-ghost">Sign In</button>
            <button className="gc-btn-nav">Request Pickup</button>
          </div>
        </nav>

        {/* MAIN */}
        <div className="gc-page">
          {/* LEFT PANEL */}
          <div className="gc-left">
            <RecycleIcon />
            <h1>Welcome Back!</h1>
            <p>
              Login to continue managing your waste pickups, track requests,
              and view your GreenCycle impact dashboard.
            </p>
          </div>

          {/* RIGHT PANEL */}
          <div className="gc-right">
            <div className="gc-card">
              <h2>Sign In</h2>
              <p className="gc-subtitle">Choose your role and enter credentials</p>

              {/* USER TYPE */}
              <span className="gc-field-label">User Type</span>
              <div className="gc-type-group">
                {USER_TYPES.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    className={`gc-type-btn${selectedType === id ? " selected" : ""}`}
                    onClick={() => setSelectedType(id)}
                    type="button"
                  >
                    <Icon />
                    {label}
                  </button>
                ))}
              </div>

              {/* FORM */}
              <div className="gc-field-group">
                <label className="gc-field-label" htmlFor="username">Username</label>
                <input
                  className="gc-input"
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="gc-field-group">
                <label className="gc-field-label" htmlFor="password">Password</label>
                <input
                  className="gc-input"
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button className="gc-btn-login" onClick={handleLogin}>
                Login →
              </button>

              <p className="gc-forgot">
                <a href="#">Forgot password?</a>
              </p>

              <p className="gc-register">
                Don't have an account? <a href="#">Register</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}