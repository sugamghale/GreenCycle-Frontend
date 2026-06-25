import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = "/api";

const USER_TYPES = [
  {
    value: "customer",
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

export default function Register() {
  const navigate = useNavigate();

  const [userType, setUserType] = useState("customer");
  const [form, setForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (apiError) setApiError("");
  }

  function validate() {
    const newErrors = {};
    if (!form.username.trim()) newErrors.username = "Username is required.";
    if (!form.email.trim()) newErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Enter a valid email address.";
    if (!form.first_name.trim())
      newErrors.first_name = "First name is required.";
    if (!form.last_name.trim()) newErrors.last_name = "Last name is required.";
    if (!form.password) newErrors.password = "Password is required.";
    else if (form.password.length < 4)
      newErrors.password = "Password must be at least 4 characters.";
    if (!form.confirmPassword)
      newErrors.confirmPassword = "Please confirm your password.";
    else if (form.password !== form.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match.";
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
    setApiError("");

    try {
      await axios.post(`${API_BASE_URL}/auth/register`, {
        username: form.username.trim(),
        email: form.email.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        password: form.password,
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
        user_type: userType,
      });

      setSubmitting(false);
      setSuccess(true);

      // Redirect to login after a short delay
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setSubmitting(false);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Registration failed. Please try again.";
      setApiError(msg);
    }
  }

  if (success) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[#FAFAF8] px-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-8 h-8"
            >
              <path d="M5 12l5 5L20 7" />
            </svg>
          </div>
          <h2 className="font-heading text-2xl font-bold text-emerald-950 mb-2">
            Registration Successful!
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Your account has been created. Redirecting to login…
          </p>
          <Link
            to="/login"
            className="text-sm font-semibold text-emerald-700 hover:underline"
          >
            Go to Login now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-64px)]">
      {/* Left panel — brand showcase */}
      <div className="relative md:w-[42%] bg-gradient-to-br from-emerald-950 via-[#0f2417] to-emerald-900 flex flex-col items-center justify-center px-10 py-20 text-center overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-10 left-10 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
          <div className="absolute bottom-20 right-10 w-48 h-48 bg-emerald-400/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-emerald-600/5 rounded-full blur-xl" />
        </div>

        <div className="relative z-10">
          <h1 className="font-heading text-white text-4xl font-bold mb-4 leading-tight">
            Join GreenCycle
          </h1>
          <p className="text-emerald-200/80 text-base max-w-sm leading-relaxed">
            Create your account and start contributing to a cleaner Kathmandu
            Valley today.
          </p>

          {/* Benefits */}
          <div className="mt-10 space-y-4 text-left max-w-xs mx-auto">
            {[
              { text: "Free account, no hidden charges" },
              { text: "Request pickups instantly" },
              { text: "Track your environmental impact" },
              { text: "Join a community of 700+ residents" },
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

          <div className="mt-12 pt-8 border-t border-emerald-800/50">
            <p className="text-xs text-emerald-400/70">
              Already have an account?
            </p>
            <Link
              to="/login"
              className="text-sm font-semibold text-emerald-300 hover:text-white transition-colors"
            >
              Sign in here →
            </Link>
          </div>
        </div>
      </div>

      {/* Right panel — registration form */}
      <div className="flex-1 bg-[#FAFAF8] flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-[460px]">
          <h2 className="font-heading text-[28px] font-bold text-emerald-950 mb-1">
            Create Account
          </h2>
          <p className="text-sm text-gray-500 mb-7">
            Fill in your details to get started
          </p>

          {/* User type selector */}
          <div className="mb-6">
            <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase mb-3">
              Register as
            </p>
            <div className="grid grid-cols-2 gap-3">
              {USER_TYPES.map((t) => {
                const active = userType === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setUserType(t.value)}
                    className={`relative flex items-center justify-center gap-3 rounded-xl border-2 py-4 transition-all duration-200 ${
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
                      className={`text-sm font-semibold transition-colors duration-200 ${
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

          {/* Name fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Field label="First Name" error={errors.first_name}>
              <input
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                placeholder="John"
                className={`${inputBase} ${
                  errors.first_name ? inputError : inputNormal
                }`}
              />
            </Field>
            <Field label="Last Name" error={errors.last_name}>
              <input
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
                placeholder="Doe"
                className={`${inputBase} ${
                  errors.last_name ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {/* Username & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Field label="Username" error={errors.username}>
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="johndoe"
                className={`${inputBase} ${
                  errors.username ? inputError : inputNormal
                }`}
              />
            </Field>
            <Field label="Email" error={errors.email}>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="john@example.com"
                className={`${inputBase} ${
                  errors.email ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {/* Phone */}
          <div className="mb-4">
            <Field label="Phone (optional)" error={errors.phone}>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+977-98XXXXXXXX"
                className={`${inputBase} ${
                  errors.phone ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {/* Address */}
          <div className="mb-4">
            <Field label="Address (optional)" error={errors.address}>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Kathmandu, Ward 10"
                className={`${inputBase} ${
                  errors.address ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {/* Password fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <Field label="Password" error={errors.password}>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`${inputBase} ${
                  errors.password ? inputError : inputNormal
                }`}
              />
            </Field>
            <Field label="Confirm Password" error={errors.confirmPassword}>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className={`${inputBase} ${
                  errors.confirmPassword ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {/* Error banner */}
          {apiError && (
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
              <p className="text-sm text-red-600">{apiError}</p>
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
                <span className="opacity-80">Creating account…</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>

          <div className="relative my-6">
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
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline transition-colors"
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
