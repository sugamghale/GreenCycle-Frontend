import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import heroLightMode from "../assets/heroLightMode.png";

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
    color: "#009b67",
  },
  {
    value: "collector",
    label: "Collector",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M3 13h2l1.5-4.5A2 2 0 0 1 8.4 7H15a2 2 0 0 1 2 1.6L18 13h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a2.5 2.5 0 0 1-5 0H9a2.5 2.5 0 0 1-5 0H3a1 1 0 0 1 1-1z" />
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

export default function Register() {
  const navigate = useNavigate();

  const [userType, setUserType] = useState("customer");
  const [form, setForm] = useState({
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    confirmPassword: "",
    phone: "",
    province_id: "",
    district_id: "",
    local_body_id: "",
    ward_id: "",
    house_number: "",
    tole_street: "",
  });
  const [locations, setLocations] = useState({
    provinces: [],
    districts: [],
    localBodies: [],
    wards: [],
  });
  const [locationLoading, setLocationLoading] = useState({
    provinces: false,
    districts: false,
    localBodies: false,
    wards: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadProvinces() {
      setLocationLoading((prev) => ({ ...prev, provinces: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/locations/provinces`);
        if (!cancelled) {
          setLocations((prev) => ({ ...prev, provinces: response.data.data }));
        }
      } catch {
        if (!cancelled) setLocationError("Unable to load provinces. Please refresh the page.");
      } finally {
        if (!cancelled) {
          setLocationLoading((prev) => ({ ...prev, provinces: false }));
        }
      }
    }

    loadProvinces();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!form.province_id) return undefined;

    async function loadDistricts() {
      setLocationLoading((prev) => ({ ...prev, districts: true }));
      try {
        const response = await axios.get(
          `${API_BASE_URL}/locations/provinces/${form.province_id}/districts`,
        );
        if (!cancelled) {
          setLocations((prev) => ({ ...prev, districts: response.data.data }));
        }
      } catch {
        if (!cancelled) setLocationError("Unable to load districts. Please try again.");
      } finally {
        if (!cancelled) {
          setLocationLoading((prev) => ({ ...prev, districts: false }));
        }
      }
    }

    loadDistricts();
    return () => {
      cancelled = true;
    };
  }, [form.province_id]);

  useEffect(() => {
    let cancelled = false;
    if (!form.district_id) return undefined;

    async function loadLocalBodies() {
      setLocationLoading((prev) => ({ ...prev, localBodies: true }));
      try {
        const response = await axios.get(
          `${API_BASE_URL}/locations/districts/${form.district_id}/localbodies`,
        );
        if (!cancelled) {
          setLocations((prev) => ({ ...prev, localBodies: response.data.data }));
        }
      } catch {
        if (!cancelled) {
          setLocationError("Unable to load local bodies. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLocationLoading((prev) => ({ ...prev, localBodies: false }));
        }
      }
    }

    loadLocalBodies();
    return () => {
      cancelled = true;
    };
  }, [form.district_id]);

  useEffect(() => {
    let cancelled = false;
    if (!form.local_body_id) return undefined;

    async function loadWards() {
      setLocationLoading((prev) => ({ ...prev, wards: true }));
      try {
        const response = await axios.get(
          `${API_BASE_URL}/locations/localbodies/${form.local_body_id}/wards`,
        );
        if (!cancelled) {
          setLocations((prev) => ({ ...prev, wards: response.data.data }));
        }
      } catch {
        if (!cancelled) setLocationError("Unable to load wards. Please try again.");
      } finally {
        if (!cancelled) {
          setLocationLoading((prev) => ({ ...prev, wards: false }));
        }
      }
    }

    loadWards();
    return () => {
      cancelled = true;
    };
  }, [form.local_body_id]);

  function handleChange(e) {
    const { name, value } = e.target;
    const resetFields = {
      province_id: { district_id: "", local_body_id: "", ward_id: "" },
      district_id: { local_body_id: "", ward_id: "" },
      local_body_id: { ward_id: "" },
    };
    const resetLocationLists = {
      province_id: { districts: [], localBodies: [], wards: [] },
      district_id: { localBodies: [], wards: [] },
      local_body_id: { wards: [] },
    };
    const resetLoading = {
      province_id: { districts: false, localBodies: false, wards: false },
      district_id: { localBodies: false, wards: false },
      local_body_id: { wards: false },
    };

    setForm((prev) => ({ ...prev, [name]: value, ...resetFields[name] }));
    if (resetLocationLists[name]) {
      setLocations((prev) => ({ ...prev, ...resetLocationLists[name] }));
      setLocationLoading((prev) => ({ ...prev, ...resetLoading[name] }));
    }
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (apiError) setApiError("");
    if (locationError) setLocationError("");
  }

  function validate() {
    const newErrors = {};
    if (!form.email.trim()) newErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Enter a valid email address.";
    if (!form.first_name.trim())
      newErrors.first_name = "First name is required.";
    if (!form.last_name.trim()) newErrors.last_name = "Last name is required.";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required.";
    if (!form.province_id) newErrors.province_id = "Province is required.";
    if (!form.district_id) newErrors.district_id = "District is required.";
    if (!form.local_body_id)
      newErrors.local_body_id = "Local body is required.";
    if (!form.ward_id) newErrors.ward_id = "Ward number is required.";
    if (!form.house_number.trim())
      newErrors.house_number = "House number is required.";
    if (!form.tole_street.trim())
      newErrors.tole_street = "Tole or street name is required.";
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
        email: form.email.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        password: form.password,
        phone: form.phone.trim(),
        ward_id: Number(form.ward_id),
        house_number: form.house_number.trim(),
        tole_street: form.tole_street.trim(),
        user_type: userType,
      });

      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Registration failed. Please try again.";
      setApiError(msg);
    } finally {
      setSubmitting(false);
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
    <div className="min-h-[calc(100vh-92px)] overflow-hidden bg-[#fdfefd] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto grid min-h-[640px] max-w-[1280px] overflow-hidden rounded-[2rem] border border-emerald-950/[0.06] bg-white shadow-[0_18px_55px_rgba(7,60,42,0.08)] lg:grid-cols-[0.92fr_1.08fr]">
      <section className="relative isolate overflow-hidden bg-[#f7fcf9] px-7 py-12 sm:px-12 lg:min-h-full lg:px-14 lg:py-16">
        <img
          src={heroLightMode}
          alt="Recycling bin in Kathmandu"
          className="pointer-events-none absolute -bottom-8 -right-[58%] z-[-2] h-[120%] max-w-none opacity-90 mix-blend-multiply lg:-right-[50%]"
        />
        <div className="pointer-events-none absolute inset-0 z-[-1] bg-[linear-gradient(90deg,#f7fcf9_0%,rgba(247,252,249,0.97)_42%,rgba(247,252,249,0.48)_70%,rgba(247,252,249,0.08)_100%)]" />
        <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-emerald-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-48 w-48 rounded-full border-[24px] border-emerald-300/25" />

        <div className="relative max-w-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 font-body text-[0.62rem] font-bold tracking-wide text-[#009b67] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            JOIN GREENCYCLE
          </span>
          <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-[#073c2a] sm:text-5xl">
            A cleaner city starts <span className="italic text-[#009b67]">with you.</span>
          </h1>
          <p className="mt-5 max-w-xs font-body text-sm leading-6 text-slate-600">
            Create your account to request pickups, follow your collections, and make every green action count.
          </p>

          <div className="mt-8 space-y-3">
            {[
              "Free account, no hidden charges",
              "Request pickups instantly",
              "Track your environmental impact",
              "Join a cleaner Kathmandu community",
            ].map((text) => (
              <div key={text} className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/60 px-3 py-2.5 backdrop-blur-sm">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-[#009b67]">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="m5 12 4 4L19 6" /></svg>
                </span>
                <span className="font-body text-sm font-medium text-[#174e3c]">{text}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-emerald-200/80 pt-6">
            <p className="font-body text-xs text-slate-500">Already have an account?</p>
            <Link to="/login" className="mt-1 inline-flex font-body text-sm font-bold text-[#008d61] transition hover:text-[#006b49] hover:underline">Sign in here →</Link>
          </div>
        </div>
      </section>

      {/* Right panel — registration form */}
      <section className="flex items-start justify-center bg-[#fdfefd] px-6 py-12 sm:px-10 lg:px-12 lg:py-14">
        <form onSubmit={handleSubmit} className="w-full max-w-[540px] rounded-3xl border border-emerald-950/[0.07] bg-white p-6 shadow-[0_12px_34px_rgba(7,60,42,0.06)] sm:p-8">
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
                placeholder="Ram"
                required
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
                placeholder="KC"
                required
                className={`${inputBase} ${
                  errors.last_name ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {/* Email */}
          <div className="mb-4">
            <Field label="Email" error={errors.email}>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
                placeholder="ram@gmail.com"
                className={`${inputBase} ${
                  errors.email ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {/* Phone */}
          <div className="mb-4">
            <Field label="Phone Number" error={errors.phone}>
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="+977-98XXXXXXXX"
                required
                className={`${inputBase} ${
                  errors.phone ? inputError : inputNormal
                }`}
              />
            </Field>
          </div>

          {/* Address details */}
          <section className="mb-4" aria-labelledby="address-details-heading">
            <h3
              id="address-details-heading"
              className="text-sm font-semibold text-gray-700 mb-3"
            >
              Address Details
            </h3>
            {locationError && (
              <p className="mb-3 text-sm text-red-600">{locationError}</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Province" error={errors.province_id}>
                <select
                  name="province_id"
                  value={form.province_id}
                  onChange={handleChange}
                  required
                  disabled={locationLoading.provinces}
                  className={`${inputBase} ${
                    errors.province_id ? inputError : inputNormal
                  } disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400`}
                >
                  <option value="" disabled>
                    {locationLoading.provinces ? "Loading provinces..." : "Select province"}
                  </option>
                  {locations.provinces.map((province) => (
                    <option key={province.id} value={province.id}>
                      {province.name_en}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="District" error={errors.district_id}>
                <select
                  name="district_id"
                  value={form.district_id}
                  onChange={handleChange}
                  required
                  disabled={!form.province_id || locationLoading.districts}
                  className={`${inputBase} ${
                    errors.district_id ? inputError : inputNormal
                  } disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400`}
                >
                  <option value="" disabled>
                    {locationLoading.districts ? "Loading districts..." : "Select district"}
                  </option>
                  {locations.districts.map((district) => (
                    <option key={district.id} value={district.id}>
                      {district.name}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field
                  label="Local Body / Municipality"
                  error={errors.local_body_id}
                >
                  <select
                    name="local_body_id"
                    value={form.local_body_id}
                    onChange={handleChange}
                    required
                    disabled={!form.district_id || locationLoading.localBodies}
                    className={`${inputBase} ${
                      errors.local_body_id ? inputError : inputNormal
                    } disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400`}
                  >
                    <option value="" disabled>
                      {locationLoading.localBodies
                        ? "Loading local bodies..."
                        : "Select local body / municipality"}
                    </option>
                    {locations.localBodies.map((localBody) => (
                      <option key={localBody.id} value={localBody.id}>
                        {localBody.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Ward Number" error={errors.ward_id}>
                <select
                  name="ward_id"
                  value={form.ward_id}
                  onChange={handleChange}
                  required
                  disabled={!form.local_body_id || locationLoading.wards}
                  className={`${inputBase} ${
                    errors.ward_id ? inputError : inputNormal
                  } disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400`}
                >
                  <option value="" disabled>
                    {locationLoading.wards ? "Loading wards..." : "Select ward number"}
                  </option>
                  {locations.wards.map((ward) => (
                    <option key={ward.id} value={ward.id}>
                      Ward {ward.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="House Number" error={errors.house_number}>
                <input
                  name="house_number"
                  value={form.house_number}
                  onChange={handleChange}
                  placeholder="House number"
                  required
                  className={`${inputBase} ${
                    errors.house_number ? inputError : inputNormal
                  }`}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Tole / Street Name" error={errors.tole_street}>
                  <input
                    name="tole_street"
                    value={form.tole_street}
                    onChange={handleChange}
                    placeholder="Tole or street name"
                    required
                    className={`${inputBase} ${
                      errors.tole_street ? inputError : inputNormal
                    }`}
                  />
                </Field>
              </div>
            </div>
          </section>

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
      </section>
      </div>
    </div>
  );
}
