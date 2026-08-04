import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL = "/api";
const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";

function Field({ label, error, children }) {
  return <label className="block text-sm font-semibold text-gray-700">{label}{children}{error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}</label>;
}

export default function PasswordResetModal({ onClose }) {
  const [role, setRole] = useState("resident");
  const [form, setForm] = useState({
    email: "",
    phone: "",
    province_id: "",
    district_id: "",
    local_body_id: "",
    ward_id: "",
    tole_street: "",
    new_password: "",
    confirm_password: "",
  });
  const [locations, setLocations] = useState({ provinces: [], districts: [], localBodies: [], wards: [] });
  const [loading, setLoading] = useState({ provinces: false, districts: false, localBodies: false, wards: false });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadProvinces() {
      setLoading((current) => ({ ...current, provinces: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/locations/provinces`);
        if (!cancelled) setLocations((current) => ({ ...current, provinces: response.data.data || [] }));
      } catch {
        if (!cancelled) setLocationError("Unable to load provinces. Please try again.");
      } finally {
        if (!cancelled) setLoading((current) => ({ ...current, provinces: false }));
      }
    }
    loadProvinces();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!form.province_id) return undefined;
    async function loadDistricts() {
      setLoading((current) => ({ ...current, districts: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/locations/provinces/${form.province_id}/districts`);
        if (!cancelled) setLocations((current) => ({ ...current, districts: response.data.data || [] }));
      } catch {
        if (!cancelled) setLocationError("Unable to load districts. Please try again.");
      } finally {
        if (!cancelled) setLoading((current) => ({ ...current, districts: false }));
      }
    }
    loadDistricts();
    return () => { cancelled = true; };
  }, [form.province_id]);

  useEffect(() => {
    let cancelled = false;
    if (!form.district_id) return undefined;
    async function loadLocalBodies() {
      setLoading((current) => ({ ...current, localBodies: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/locations/districts/${form.district_id}/localbodies`);
        if (!cancelled) setLocations((current) => ({ ...current, localBodies: response.data.data || [] }));
      } catch {
        if (!cancelled) setLocationError("Unable to load local bodies. Please try again.");
      } finally {
        if (!cancelled) setLoading((current) => ({ ...current, localBodies: false }));
      }
    }
    loadLocalBodies();
    return () => { cancelled = true; };
  }, [form.district_id]);

  useEffect(() => {
    let cancelled = false;
    if (!form.local_body_id) return undefined;
    async function loadWards() {
      setLoading((current) => ({ ...current, wards: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/locations/localbodies/${form.local_body_id}/wards`);
        if (!cancelled) setLocations((current) => ({ ...current, wards: response.data.data || [] }));
      } catch {
        if (!cancelled) setLocationError("Unable to load wards. Please try again.");
      } finally {
        if (!cancelled) setLoading((current) => ({ ...current, wards: false }));
      }
    }
    loadWards();
    return () => { cancelled = true; };
  }, [form.local_body_id]);

  function handleChange(event) {
    const { name, value } = event.target;
    const dependentFields = {
      province_id: { district_id: "", local_body_id: "", ward_id: "" },
      district_id: { local_body_id: "", ward_id: "" },
      local_body_id: { ward_id: "" },
    };
    const dependentLocations = {
      province_id: { districts: [], localBodies: [], wards: [] },
      district_id: { localBodies: [], wards: [] },
      local_body_id: { wards: [] },
    };
    setForm((current) => ({ ...current, [name]: value, ...dependentFields[name] }));
    if (dependentLocations[name]) setLocations((current) => ({ ...current, ...dependentLocations[name] }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: "" }));
    setApiError("");
    setLocationError("");
  }

  function validate() {
    const nextErrors = {};
    if (!form.email.trim()) nextErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";
    if (!form.phone.trim()) nextErrors.phone = "Phone number is required.";
    if (!form.province_id) nextErrors.province_id = "Province is required.";
    if (!form.district_id) nextErrors.district_id = "District is required.";
    if (!form.local_body_id) nextErrors.local_body_id = "Local body is required.";
    if (!form.ward_id) nextErrors.ward_id = "Ward number is required.";
    if (!form.tole_street.trim()) nextErrors.tole_street = "Tole or street name is required.";
    if (form.new_password.length < 8) nextErrors.new_password = "Use at least 8 characters.";
    if (form.new_password !== form.confirm_password) nextErrors.confirm_password = "Passwords do not match.";
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setApiError("");
    try {
      await axios.post(`${API_BASE_URL}/auth/reset-password`, {
        user_type: role,
        email: form.email.trim(),
        phone: form.phone.trim(),
        ward_id: Number(form.ward_id),
        tole_street: form.tole_street.trim(),
        new_password: form.new_password,
        confirm_password: form.confirm_password,
      });
      setSuccess(true);
    } catch {
      setApiError("We couldn't reset the password. Check your details and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <div className="my-6 w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4"><div><h2 className="text-xl font-bold text-emerald-950">Reset your password</h2><p className="mt-1 text-sm text-gray-500">Verify the details used when registering. House number is not required.</p></div><button type="button" onClick={onClose} aria-label="Close reset password" className="rounded-lg px-2 py-1 text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700">×</button></div>
        {success ? <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 p-5"><p className="font-bold text-emerald-900">Password reset successfully.</p><p className="mt-1 text-sm text-emerald-800">You can now sign in with your new password.</p><button type="button" onClick={onClose} className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800">Back to sign in</button></div> : <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">Reset account type</p><div className="grid grid-cols-2 gap-3">{[["resident", "Resident"], ["collector", "Collector"]].map(([value, label]) => <button key={value} type="button" onClick={() => setRole(value)} className={`rounded-xl border-2 px-4 py-3 text-sm font-bold transition ${role === value ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-gray-100 bg-white text-gray-500 hover:border-gray-200"}`}>{label}</button>)}</div></div>
          {locationError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{locationError}</p>}
          {apiError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{apiError}</p>}
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Registered email" error={errors.email}><input className={inputClass} name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} /></Field><Field label="Registered phone number" error={errors.phone}><input className={inputClass} name="phone" type="tel" value={form.phone} onChange={handleChange} /></Field></div>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Province" error={errors.province_id}><select className={inputClass} name="province_id" value={form.province_id} onChange={handleChange} disabled={loading.provinces}><option value="">{loading.provinces ? "Loading provinces..." : "Select province"}</option>{locations.provinces.map((item) => <option key={item.id} value={item.id}>{item.name_en}</option>)}</select></Field><Field label="District" error={errors.district_id}><select className={inputClass} name="district_id" value={form.district_id} onChange={handleChange} disabled={!form.province_id || loading.districts}><option value="">{loading.districts ? "Loading districts..." : "Select district"}</option>{locations.districts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field></div>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Local body / municipality" error={errors.local_body_id}><select className={inputClass} name="local_body_id" value={form.local_body_id} onChange={handleChange} disabled={!form.district_id || loading.localBodies}><option value="">{loading.localBodies ? "Loading local bodies..." : "Select local body"}</option>{locations.localBodies.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field><Field label="Ward number" error={errors.ward_id}><select className={inputClass} name="ward_id" value={form.ward_id} onChange={handleChange} disabled={!form.local_body_id || loading.wards}><option value="">{loading.wards ? "Loading wards..." : "Select ward"}</option>{locations.wards.map((item) => <option key={item.id} value={item.id}>Ward {item.name}</option>)}</select></Field></div>
          <Field label="Registered tole / street name" error={errors.tole_street}><input className={inputClass} name="tole_street" value={form.tole_street} onChange={handleChange} /></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="New password" error={errors.new_password}><input className={inputClass} name="new_password" type="password" autoComplete="new-password" value={form.new_password} onChange={handleChange} /></Field><Field label="Confirm new password" error={errors.confirm_password}><input className={inputClass} name="confirm_password" type="password" autoComplete="new-password" value={form.confirm_password} onChange={handleChange} /></Field></div>
          <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={onClose} disabled={submitting} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 disabled:opacity-50">Cancel</button><button type="submit" disabled={submitting} className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50">{submitting ? "Verifying..." : "Reset password"}</button></div>
        </form>}
      </div>
    </div>
  );
}
