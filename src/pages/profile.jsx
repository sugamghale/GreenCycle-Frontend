import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

const API_BASE_URL = "/api";

const EMPTY_FORM = {
  first_name: "",
  last_name: "",
  phone: "",
  province_id: "",
  district_id: "",
  local_body_id: "",
  ward_id: "",
  house_number: "",
  tole_street: "",
};

const inputBase =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

function Field({ label, hint, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </span>
      {children}
      {hint && !error && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
      {error && <span className="mt-1.5 block text-xs font-medium text-rose-600">{error}</span>}
    </label>
  );
}

function DetailItem({ label, value, wide = false }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function SectionCard({ icon, title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          {icon}
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20c.8-3.8 3.7-6 7.5-6s6.7 2.2 7.5 6" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      <path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      <path d="M12 3 19 6v5c0 4.7-2.9 8-7 10-4.1-2-7-5.3-7-10V6l7-3Z" />
      <path d="m9.2 12 1.8 1.8 3.9-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function profileToForm(profile) {
  const address = profile?.address;
  return {
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    phone: profile?.phone || "",
    province_id: address?.province_id ? String(address.province_id) : "",
    district_id: address?.district_id ? String(address.district_id) : "",
    local_body_id: address?.local_body_id ? String(address.local_body_id) : "",
    ward_id: address?.ward_id ? String(address.ward_id) : "",
    house_number: address?.house_number || "",
    tole_street: address?.tole_street || "",
  };
}

function formatDate(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(date);
}

export default function Profile({ embedded = false }) {
  const { user, updateProfile } = useAuth();
  const pageClassName = embedded
    ? "bg-slate-50"
    : "min-h-[calc(100vh-64px)] bg-slate-50";
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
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
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadProfile() {
    const token = localStorage.getItem("token");
    setLoading(true);
    setApiError("");

    try {
      const response = await axios.get(`${API_BASE_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(response.data.profile);
      setForm(profileToForm(response.data.profile));
      updateProfile(response.data.profile);
    } catch (error) {
      setApiError(
        error.response?.data?.error || "Unable to load your profile. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // The request resolves asynchronously; this mount effect initializes profile state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProfile();
    // loadProfile is intentionally invoked once when the protected profile route mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadProvinces() {
      setLocationLoading((previous) => ({ ...previous, provinces: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/locations/provinces`);
        if (!cancelled) {
          setLocations((previous) => ({ ...previous, provinces: response.data.data }));
        }
      } catch {
        if (!cancelled) setLocationError("Unable to load provinces.");
      } finally {
        if (!cancelled) {
          setLocationLoading((previous) => ({ ...previous, provinces: false }));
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
      setLocationLoading((previous) => ({ ...previous, districts: true }));
      try {
        const response = await axios.get(
          `${API_BASE_URL}/locations/provinces/${form.province_id}/districts`,
        );
        if (!cancelled) {
          setLocations((previous) => ({ ...previous, districts: response.data.data }));
        }
      } catch {
        if (!cancelled) setLocationError("Unable to load districts.");
      } finally {
        if (!cancelled) {
          setLocationLoading((previous) => ({ ...previous, districts: false }));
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
      setLocationLoading((previous) => ({ ...previous, localBodies: true }));
      try {
        const response = await axios.get(
          `${API_BASE_URL}/locations/districts/${form.district_id}/localbodies`,
        );
        if (!cancelled) {
          setLocations((previous) => ({ ...previous, localBodies: response.data.data }));
        }
      } catch {
        if (!cancelled) setLocationError("Unable to load local bodies.");
      } finally {
        if (!cancelled) {
          setLocationLoading((previous) => ({ ...previous, localBodies: false }));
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
      setLocationLoading((previous) => ({ ...previous, wards: true }));
      try {
        const response = await axios.get(
          `${API_BASE_URL}/locations/localbodies/${form.local_body_id}/wards`,
        );
        if (!cancelled) {
          setLocations((previous) => ({ ...previous, wards: response.data.data }));
        }
      } catch {
        if (!cancelled) setLocationError("Unable to load ward numbers.");
      } finally {
        if (!cancelled) {
          setLocationLoading((previous) => ({ ...previous, wards: false }));
        }
      }
    }

    loadWards();
    return () => {
      cancelled = true;
    };
  }, [form.local_body_id]);

  function handleChange(event) {
    const { name, value } = event.target;
    const resetFields = {
      province_id: { district_id: "", local_body_id: "", ward_id: "" },
      district_id: { local_body_id: "", ward_id: "" },
      local_body_id: { ward_id: "" },
    };
    const resetLists = {
      province_id: { districts: [], localBodies: [], wards: [] },
      district_id: { localBodies: [], wards: [] },
      local_body_id: { wards: [] },
    };

    setForm((previous) => ({ ...previous, [name]: value, ...resetFields[name] }));
    if (resetLists[name]) {
      setLocations((previous) => ({ ...previous, ...resetLists[name] }));
    }
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: "" }));
    if (apiError) setApiError("");
    if (locationError) setLocationError("");
  }

  function validate() {
    const nextErrors = {};
    if (!form.first_name.trim()) nextErrors.first_name = "First name is required.";
    if (!form.last_name.trim()) nextErrors.last_name = "Last name is required.";
    if (!form.phone.trim()) nextErrors.phone = "Phone number is required.";
    if (!form.province_id) nextErrors.province_id = "Province is required.";
    if (!form.district_id) nextErrors.district_id = "District is required.";
    if (!form.local_body_id) nextErrors.local_body_id = "Local body is required.";
    if (!form.ward_id) nextErrors.ward_id = "Ward is required.";
    if (!form.house_number.trim()) nextErrors.house_number = "House number is required.";
    if (!form.tole_street.trim()) nextErrors.tole_street = "Tole or street is required.";
    return nextErrors;
  }

  async function handleSave(event) {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const token = localStorage.getItem("token");
    setSaving(true);
    setApiError("");

    try {
      const response = await axios.patch(
        `${API_BASE_URL}/users/profile`,
        {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          phone: form.phone.trim(),
          address: {
            ward_id: Number(form.ward_id),
            house_number: form.house_number.trim(),
            tole_street: form.tole_street.trim(),
          },
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const savedProfile = response.data.profile;
      setProfile(savedProfile);
      setForm(profileToForm(savedProfile));
      updateProfile(savedProfile);
      setEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (error) {
      const responseErrors = error.response?.data?.errors;
      if (responseErrors) setErrors(responseErrors);
      setApiError(
        error.response?.data?.error || "Unable to save your profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing() {
    setForm(profileToForm(profile));
    setErrors({});
    setApiError("");
    setSuccess("");
    setEditing(true);
  }

  function cancelEditing() {
    setForm(profileToForm(profile));
    setErrors({});
    setApiError("");
    setLocationError("");
    setEditing(false);
  }

  if (!user) return null;

  if (loading) {
    return (
      <div className={`${pageClassName} px-5 py-10 sm:px-8`}>
        <div className="mx-auto max-w-5xl animate-pulse space-y-5">
          <div className="h-48 rounded-3xl bg-slate-200" />
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="h-64 rounded-2xl bg-slate-200" />
            <div className="h-64 rounded-2xl bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className={`${pageClassName} px-5 py-16 sm:px-8`}>
        <div className="mx-auto max-w-md rounded-2xl border border-rose-100 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Profile unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">{apiError || "We could not load your profile."}</p>
          <button type="button" onClick={loadProfile} className="mt-5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
            Try again
          </button>
        </div>
      </div>
    );
  }

  const displayName = profile.name || profile.username;
  const initial = displayName.charAt(0).toUpperCase();
  const roleLabel = profile.role === "customer" ? "Resident" : profile.role;
  const address = profile.address;
  const addressSummary = address
    ? [address.house_number, address.tole_street, address.local_body_name, address.district_name, address.province_name]
        .filter(Boolean)
        .join(", ")
    : "No saved address yet";

  return (
    <div className={`${pageClassName} px-4 py-8 sm:px-8 sm:py-12`}>
      <div className="mx-auto max-w-5xl">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 px-6 py-8 text-white shadow-xl shadow-emerald-950/15 sm:px-9 sm:py-10">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-teal-300/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold ring-1 ring-white/20">
                {initial}
              </div>
              <div>
                <p className="text-sm font-medium text-emerald-200">Account profile</p>
                <h1 className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">{displayName}</h1>
                <p className="mt-1 text-sm text-emerald-100/85">{profile.email}</p>
              </div>
            </div>
            {!editing && (
              <button type="button" onClick={startEditing} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true"><path d="m4 20 4.2-.9L19 8.3a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z" strokeLinecap="round" strokeLinejoin="round" /><path d="m13.8 7.5 2.8 2.8" strokeLinecap="round" /></svg>
                Edit profile
              </button>
            )}
          </div>
        </section>

        {success && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">✓</span>
            {success}
          </div>
        )}

        {apiError && profile && (
          <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {apiError}
          </div>
        )}

        {!editing ? (
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <SectionCard icon={<UserIcon />} title="Personal information" subtitle="Your registered account details">
              <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                <DetailItem label="First name" value={profile.first_name} />
                <DetailItem label="Last name" value={profile.last_name} />
                <DetailItem label="Phone number" value={profile.phone} />
                <DetailItem label="Username" value={profile.username} />
                <DetailItem label="Email address" value={profile.email} wide />
              </div>
            </SectionCard>

            <SectionCard icon={<PinIcon />} title="Saved address" subtitle="Used for collection pickups">
              <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                <DetailItem label="Province" value={address?.province_name} />
                <DetailItem label="District" value={address?.district_name} />
                <DetailItem label="Local body / municipality" value={address?.local_body_name} />
                <DetailItem label="Ward number" value={address?.ward_number ? `Ward ${address.ward_number}` : ""} />
                <DetailItem label="House number" value={address?.house_number} />
                <DetailItem label="Tole / street" value={address?.tole_street} />
              </div>
              <div className="mt-5 rounded-xl bg-emerald-50 px-3.5 py-3 text-sm leading-relaxed text-emerald-900">
                <span className="font-semibold">Address summary: </span>{addressSummary}
              </div>
            </SectionCard>

            <div className="lg:col-span-2">
              <SectionCard icon={<ShieldIcon />} title="Account details" subtitle="Security and membership information">
                <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-3">
                  <DetailItem label="Account type" value={roleLabel ? `${roleLabel} account` : ""} />
                  <DetailItem label="Account status" value={profile.is_verified ? "Verified" : "Active"} />
                  <DetailItem label="Member since" value={formatDate(profile.created_at)} />
                </div>
              </SectionCard>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <SectionCard icon={<UserIcon />} title="Edit personal information" subtitle="Keep your pickup contact details current">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name" error={errors.first_name}>
                  <input name="first_name" value={form.first_name} onChange={handleChange} className={inputBase} autoComplete="given-name" />
                </Field>
                <Field label="Last name" error={errors.last_name}>
                  <input name="last_name" value={form.last_name} onChange={handleChange} className={inputBase} autoComplete="family-name" />
                </Field>
                <Field label="Phone number" error={errors.phone}>
                  <input name="phone" value={form.phone} onChange={handleChange} className={inputBase} autoComplete="tel" />
                </Field>
                <Field label="Email address" hint="Email changes are not available from this page.">
                  <input value={profile.email || ""} disabled className={inputBase} />
                </Field>
              </div>
            </SectionCard>

            <SectionCard icon={<PinIcon />} title="Edit saved address" subtitle="Choose the location used for your waste pickups">
              {locationError && <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{locationError}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Province" error={errors.province_id}>
                  <select name="province_id" value={form.province_id} onChange={handleChange} disabled={locationLoading.provinces} className={inputBase}>
                    <option value="">{locationLoading.provinces ? "Loading provinces..." : "Select province"}</option>
                    {locations.provinces.map((province) => <option key={province.id} value={province.id}>{province.name_en}</option>)}
                  </select>
                </Field>
                <Field label="District" error={errors.district_id}>
                  <select name="district_id" value={form.district_id} onChange={handleChange} disabled={!form.province_id || locationLoading.districts} className={inputBase}>
                    <option value="">{locationLoading.districts ? "Loading districts..." : "Select district"}</option>
                    {locations.districts.map((district) => <option key={district.id} value={district.id}>{district.name}</option>)}
                  </select>
                </Field>
                <Field label="Local body / municipality" error={errors.local_body_id}>
                  <select name="local_body_id" value={form.local_body_id} onChange={handleChange} disabled={!form.district_id || locationLoading.localBodies} className={inputBase}>
                    <option value="">{locationLoading.localBodies ? "Loading local bodies..." : "Select local body"}</option>
                    {locations.localBodies.map((localBody) => <option key={localBody.id} value={localBody.id}>{localBody.name}</option>)}
                  </select>
                </Field>
                <Field label="Ward number" error={errors.ward_id}>
                  <select name="ward_id" value={form.ward_id} onChange={handleChange} disabled={!form.local_body_id || locationLoading.wards} className={inputBase}>
                    <option value="">{locationLoading.wards ? "Loading wards..." : "Select ward"}</option>
                    {locations.wards.map((ward) => <option key={ward.id} value={ward.id}>Ward {ward.name}</option>)}
                  </select>
                </Field>
                <Field label="House number" error={errors.house_number}>
                  <input name="house_number" value={form.house_number} onChange={handleChange} className={inputBase} autoComplete="address-line1" />
                </Field>
                <Field label="Tole / street" error={errors.tole_street}>
                  <input name="tole_street" value={form.tole_street} onChange={handleChange} className={inputBase} autoComplete="address-line2" />
                </Field>
              </div>
            </SectionCard>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
              <button type="button" onClick={cancelEditing} disabled={saving} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400">
                {saving && <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 animate-spin"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="3" /><path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>}
                {saving ? "Saving changes..." : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
