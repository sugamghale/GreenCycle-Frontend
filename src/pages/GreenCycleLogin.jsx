import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import PasswordResetModal from "../components/PasswordResetModal.jsx";
import heroLightMode from "../assets/heroLightMode.png";

const USER_TYPES = [
  {
    value: "resident",
    label: "Resident",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
      </svg>
    ),
    color: "#009b67",
  },
  {
    value: "admin",
    label: "Admin",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" />
      </svg>
    ),
    color: "#0f766e",
  },
  {
    value: "collector",
    label: "Collector",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M3 13h2l1.5-4.5A2 2 0 0 1 8.4 7H15a2 2 0 0 1 2 1.6L18 13h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a2.5 2.5 0 0 1-5 0H9a2.5 2.5 0 0 1-5 0H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" />
      </svg>
    ),
    color: "#2d8a47",
  },
];

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-body text-sm font-semibold text-[#174e3c]">{label}</label>
      {children}
      {error && <span className="font-body text-xs text-red-500">{error}</span>}
    </div>
  );
}

const inputBase =
  "w-full rounded-xl border bg-white px-4 py-3 font-body text-sm text-[#073c2a] outline-none shadow-sm transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";
const inputError = "border-red-400 ring-2 ring-red-100";
const inputNormal = "border-emerald-950/10";

export default function GreenCycleLogin() {
  const navigate = useNavigate();
  const { login, loginError, setLoginError } = useAuth();
  const [userType, setUserType] = useState("resident");
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: "" }));
    if (loginError) setLoginError("");
  }

  function validate() {
    const nextErrors = {};
    if (!form.email.trim()) nextErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";
    if (!form.password) nextErrors.password = "Password is required.";
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setLoginError("");

    try {
      const result = await login({
        email: form.email.trim(),
        password: form.password,
        userType,
      });
      setSubmitting(false);

      if (result?.success) {
        if (result.role === "admin") navigate("/admin");
        else if (result.role === "collector") navigate("/collector");
        else navigate("/request-pickup");
      }
    } catch {
      setSubmitting(false);
      setLoginError("An unexpected error occurred. Please try again.");
    }
  }

  return (
    <div className="min-h-[calc(100vh-92px)] overflow-hidden bg-[#fdfefd] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto grid min-h-[640px] max-w-[1280px] overflow-hidden rounded-[2rem] border border-emerald-950/[0.06] bg-white shadow-[0_18px_55px_rgba(7,60,42,0.08)] lg:grid-cols-[1.04fr_0.96fr]">
        <section className="relative isolate min-h-[360px] overflow-hidden bg-[#f7fcf9] px-7 py-12 sm:px-12 lg:min-h-full lg:px-16 lg:py-16">
          <img
            src={heroLightMode}
            alt="Recycling bin in Kathmandu"
            className="pointer-events-none absolute -bottom-8 -right-[46%] z-[-2] h-[120%] max-w-none opacity-90 mix-blend-multiply lg:-right-[35%]"
          />
          <div className="pointer-events-none absolute inset-0 z-[-1] bg-[linear-gradient(90deg,#f7fcf9_0%,rgba(247,252,249,0.96)_37%,rgba(247,252,249,0.52)_62%,rgba(247,252,249,0.08)_100%)]" />
          <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-emerald-200/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-12 h-48 w-48 rounded-full border-[24px] border-emerald-300/25" />

          <div className="relative max-w-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 font-body text-[0.62rem] font-bold tracking-wide text-[#009b67] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              WELCOME TO GREENCYCLE
            </span>
            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-[#073c2a] sm:text-5xl">
              Welcome back to a <span className="italic text-[#009b67]">cleaner city.</span>
            </h1>
            <p className="mt-5 max-w-xs font-body text-sm leading-6 text-slate-600">
              Sign in to schedule pickups, follow your collections, and keep track of your environmental impact.
            </p>

            <div className="mt-8 space-y-3">
              {[
                "Schedule pickups in seconds",
                "Track collectors in real time",
                "Measure your green impact",
              ].map((text) => (
                <div key={text} className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/60 px-3 py-2.5 backdrop-blur-sm">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-[#009b67]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="m5 12 4 4L19 6" /></svg>
                  </span>
                  <span className="font-body text-sm font-medium text-[#174e3c]">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center bg-[#fdfefd] px-6 py-12 sm:px-10 lg:px-14">
          <form onSubmit={handleSubmit} className="w-full max-w-[430px] rounded-3xl border border-emerald-950/[0.07] bg-white p-6 shadow-[0_12px_34px_rgba(7,60,42,0.06)] sm:p-8">
            <p className="font-body text-[0.65rem] font-bold tracking-wide text-[#009b67]">WELCOME BACK</p>
            <h2 className="mt-1 font-heading text-4xl font-semibold tracking-[-0.04em] text-[#073c2a]">Sign in</h2>
            <p className="mt-2 font-body text-sm text-slate-500">Choose your role and enter your credentials.</p>

            <div className="mt-7">
              <p className="mb-3 font-body text-xs font-bold uppercase tracking-wide text-slate-400">Login as</p>
              <div className="grid grid-cols-3 gap-2.5">
                {USER_TYPES.map((type) => {
                  const active = userType === type.value;
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setUserType(type.value)}
                      className={`relative flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3 transition-all duration-200 ${
                        active
                          ? "border-emerald-500 bg-emerald-50 shadow-sm shadow-emerald-100"
                          : "border-emerald-950/[0.08] bg-white text-slate-400 hover:border-emerald-200 hover:bg-emerald-50/40"
                      }`}
                    >
                      {active && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                      <span style={{ color: active ? type.color : "#94a3b8" }}>{type.icon}</span>
                      <span className={`font-body text-xs font-semibold ${active ? "text-[#174e3c]" : "text-slate-400"}`}>{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <Field label="Email" error={errors.email}>
                <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" placeholder="Enter your email" className={`${inputBase} ${errors.email ? inputError : inputNormal}`} />
              </Field>
              <Field label="Password" error={errors.password}>
                <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Enter your password" className={`${inputBase} ${errors.password ? inputError : inputNormal}`} />
              </Field>
            </div>

            <div className="mt-4 flex justify-end">
              <button type="button" onClick={() => setShowPasswordReset(true)} className="font-body text-xs font-semibold text-[#008d61] transition hover:text-[#006b49] hover:underline">Forgot password?</button>
            </div>

            {loginError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0 text-red-500"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
                <p className="font-body text-sm text-red-600">{loginError}</p>
              </div>
            )}

            <button type="submit" disabled={submitting} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#009b67] py-3.5 font-body text-sm font-bold text-white shadow-[0_10px_20px_rgba(0,143,94,0.18)] transition hover:bg-[#00875a] disabled:bg-emerald-300">
              {submitting ? (
                <><svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" /><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg><span>Signing in…</span></>
              ) : <span>Sign in</span>}
            </button>

            <div className="relative my-6"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-emerald-950/[0.08]" /></div><div className="relative flex justify-center"><span className="bg-white px-3 font-body text-xs text-slate-400">or</span></div></div>
            <p className="text-center font-body text-sm text-slate-500">Don&apos;t have an account? <Link to="/register" className="font-bold text-[#008d61] transition hover:text-[#006b49] hover:underline">Create account</Link></p>
          </form>
        </section>
      </div>
      {showPasswordReset && <PasswordResetModal onClose={() => setShowPasswordReset(false)} />}
    </div>
  );
}
