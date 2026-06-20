import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// ─── User type options ──────────────────────────────────────────────────────
const USER_TYPES = [
  {
    value: "resident",
    label: "Resident",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
      </svg>
    ),
    color: "#6d4fc2",
  },
  {
    value: "admin",
    label: "Admin",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" />
      </svg>
    ),
    color: "#3b82f6",
  },
  {
    value: "collector",
    label: "Collector",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M3 13h2l1.5-4.5A2 2 0 0 1 8.4 7H15a2 2 0 0 1 2 1.6L18 13h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a2.5 2.5 0 0 1-5 0H9a2.5 2.5 0 0 1-5 0H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" />
      </svg>
    ),
    color: "#2d8a47",
  },
];

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-gray-800">{label}</label>
      {children}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}

const inputBase =
  "w-full text-sm text-gray-900 bg-white border rounded-lg px-4 py-3 outline-none transition-all placeholder:text-gray-400 focus:border-[#2d8a47] focus:ring-2 focus:ring-[#2d8a47]/10";
const inputError = "border-red-400 ring-2 ring-red-100";
const inputNormal = "border-gray-300";

export default function GreenCycleLogin() {
  const navigate = useNavigate();
  const { login, loginError, setLoginError } = useAuth();

  const [userType, setUserType] = useState("resident");
  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (loginError) setLoginError("");
  }

  function validate() {
    const newErrors = {};
    if (!form.username.trim()) newErrors.username = "Username is required.";
    if (!form.password) newErrors.password = "Password is required.";
    return newErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      const result = login({ userType, ...form });
      setSubmitting(false);
      if (result.success) {
        if (result.role === "admin") navigate("/admin");
        else if (result.role === "collector") navigate("/collector");
        else navigate("/request-pickup");
      }
    }, 900);
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left panel */}
      <div className="md:w-1/2 bg-[#0f2417] flex flex-col items-center justify-center px-10 py-16 text-center">
        <svg viewBox="0 0 24 24" fill="none" className="w-16 h-16 mb-6">
          <path d="M12 2l3 5h-2l2 4-5-1-1-5 3-3z" fill="#34c46c" />
          <path d="M4 9l5-1 1 5-3 3-3-7z" fill="#1f8f4f" />
          <path d="M9 21l-1-5 5 1 1 5-5-1z" fill="#34c46c" />
        </svg>
        <h1 className="font-['Sora'] text-white text-3xl font-bold mb-3">
          Welcome Back!
        </h1>
        <p className="text-[#9fd9b3] text-sm max-w-sm">
          Login to continue managing your waste pickups, track requests, and
          view your GreenCycle impact dashboard.
        </p>
        <div className="mt-8 text-xs text-[#6fa987] space-y-1">
          <p>Demo logins (password: 1234):</p>
          <p>resident1 · admin1 · collector1</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="md:w-1/2 bg-[#F5F1EA] flex items-center justify-center px-6 py-16">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h2 className="font-['Sora'] text-[28px] font-bold text-[#1a2e1c] mb-1">
            Sign In
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Choose your role and enter credentials
          </p>

          <div className="mb-5">
            <p className="text-xs font-semibold tracking-wide text-gray-500 mb-2">
              USER TYPE
            </p>
            <div className="grid grid-cols-3 gap-3">
              {USER_TYPES.map((t) => {
                const active = userType === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setUserType(t.value)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-4 transition-all ${
                      active
                        ? "border-[#2d8a47] bg-[#eaf3de]"
                        : "border-gray-300 bg-white hover:border-gray-400"
                    }`}
                  >
                    <span style={{ color: active ? t.color : "#9ca3af" }}>
                      {t.icon}
                    </span>
                    <span
                      className={`text-[13px] font-medium ${
                        active ? "text-[#1a2e1c]" : "text-gray-500"
                      }`}
                    >
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-4">
            <Field label="Username" error={errors.username}>
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Enter username"
                className={`${inputBase} ${
                  errors.username ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          <div className="mb-2">
            <Field label="Password" error={errors.password}>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter password"
                className={`${inputBase} ${
                  errors.password ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {loginError && (
            <p className="text-sm text-red-500 mb-2">{loginError}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-[#2d8a47] disabled:bg-[#9dc7a8] text-white font-semibold text-[15px] rounded-lg py-3 mt-4 hover:bg-[#256e3a] active:scale-[0.99] transition-all"
          >
            {submitting ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <span className="opacity-70">Signing in…</span>
              </>
            ) : (
              <span>Login →</span>
            )}
          </button>

          <div className="text-center mt-4">
            <a href="#" className="text-sm text-[#2d8a47] hover:underline">
              Forgot password?
            </a>
          </div>

          <hr className="my-5 border-gray-200" />

          <p className="text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <a href="#" className="font-semibold text-[#1a2e1c] hover:underline">
              Register
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}