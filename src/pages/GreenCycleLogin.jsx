import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
      <label className="text-sm font-semibold text-gray-700">{label}</label>
      {children}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}

const inputBase =
  "w-full text-sm text-gray-900 bg-white border rounded-xl px-4 py-3.5 outline-none transition-all placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 shadow-sm";
const inputError = "border-red-400 ring-2 ring-red-100";
const inputNormal = "border-gray-200";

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

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setLoginError("");

    try {
      const result = await login({
        username: form.username.trim(),
        password: form.password,
        userType: userType,
      });

      setSubmitting(false);

      if (result && result.success) {
        if (result.role === "admin" || userType === "admin") {
          navigate("/admin");
        } else if (result.role === "collector" || userType === "collector") {
          navigate("/collector");
        } else {
          navigate("/request-pickup");
        }
      }
    } catch (err) {
      setSubmitting(false);
      setLoginError("An unexpected error occurred. Please try again.");
    }
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-64px)]">
      {/* Left panel — brand showcase */}
      <div className="relative md:w-[45%] bg-gradient-to-br from-emerald-950 via-[#0f2417] to-emerald-900 flex flex-col items-center justify-center px-10 py-20 text-center overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-10 left-10 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
          <div className="absolute bottom-20 right-10 w-48 h-48 bg-emerald-400/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-emerald-600/5 rounded-full blur-xl" />
        </div>

        <div className="relative z-10">
          <h1 className="font-heading text-white text-4xl font-bold mb-4 leading-tight">
            Welcome Back!
          </h1>
          <p className="text-emerald-200/80 text-base max-w-sm leading-relaxed">
            Login to continue managing your waste pickups, track requests, and
            view your GreenCycle impact dashboard.
          </p>

          {/* Feature highlights */}
          <div className="mt-10 space-y-4 text-left max-w-xs mx-auto">
            {[
              { text: "Schedule pickups in seconds" },
              { text: "Track collectors in real time" },
              { text: "Measure your green impact" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4 text-emerald-400"
                  >
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                </div>
                <span className="text-sm text-emerald-100/90">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 bg-[#FAFAF8] flex items-center justify-center px-6 py-16">
        <form onSubmit={handleSubmit} className="w-full max-w-[400px]">
          <h2 className="font-heading text-[30px] font-bold text-emerald-950 mb-1">
            Sign In
          </h2>
          <p className="text-sm text-gray-500 mb-8">
            Choose your role and enter your credentials
          </p>

          {/* User type selector */}
          <div className="mb-6">
            <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase mb-3">
              Login as
            </p>
            <div className="grid grid-cols-3 gap-3">
              {USER_TYPES.map((t) => {
                const active = userType === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setUserType(t.value)}
                    className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 py-5 transition-all duration-200 ${
                      active
                        ? "border-emerald-600 bg-emerald-50 shadow-sm shadow-emerald-100"
                        : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm"
                    }`}
                  >
                    {active && (
                      <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500" />
                    )}
                    <span
                      style={{ color: active ? t.color : "#b0b0b0" }}
                      className="transition-colors duration-200"
                    >
                      {t.icon}
                    </span>
                    <span
                      className={`text-[13px] font-semibold transition-colors duration-200 ${
                        active ? "text-emerald-950" : "text-gray-400"
                      }`}
                    >
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fields */}
          <div className="space-y-4 mb-5">
            <Field label="Username" error={errors.username}>
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Enter your username"
                className={`${inputBase} ${
                  errors.username ? inputError : inputNormal
                }`}
              />
            </Field>

            <Field label="Password" error={errors.password}>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={`${inputBase} ${
                  errors.password ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {/* Forgot password link */}
          <div className="flex justify-end mb-5">
            <a
              href="#"
              className="text-xs text-emerald-700 hover:text-emerald-800 hover:underline font-medium transition-colors"
            >
              Forgot password?
            </a>
          </div>

          {/* Error banner */}
          {loginError && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-4">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-4 h-4 text-red-500 flex-shrink-0"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" />
              </svg>
              <p className="text-sm text-red-600">{loginError}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-emerald-700 disabled:bg-emerald-300 text-white font-semibold text-[15px] rounded-xl py-3.5 hover:bg-emerald-800 active:scale-[0.99] transition-all duration-200 shadow-md shadow-emerald-900/10"
          >
            {submitting ? (
              <>
                <svg
                  className="w-4 h-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeOpacity="0.3"
                    strokeWidth="3"
                  />
                  <path
                    d="M12 2a10 10 0 0 1 10 10"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="opacity-80">Signing in…</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>

          <div className="relative my-7">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#FAFAF8] px-3 text-xs text-gray-400">
                or
              </span>
            </div>
          </div>

          <p className="text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline transition-colors"
            >
              Create account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
