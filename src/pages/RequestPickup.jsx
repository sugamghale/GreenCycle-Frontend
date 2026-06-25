import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useRequests } from "../context/RequestsContext.jsx";

function Field({ label, optional, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13.5px] font-medium text-gray-700">
        {label}
        {optional && (
          <span className="text-gray-400 font-normal ml-1">(optional)</span>
        )}
      </label>
      {children}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}

const inputBase =
  "w-full text-sm text-gray-900 bg-white border rounded-lg px-3 py-2.5 outline-none transition-all placeholder:text-gray-400 focus:border-[#2d8a47] focus:ring-2 focus:ring-[#2d8a47]/10";
const inputError = "border-red-400 ring-2 ring-red-100";
const inputNormal = "border-gray-300";
const chevron =
  "appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")] bg-no-repeat bg-[right_10px_center] pr-9";

function SuccessScreen({ refNumber, phone, onReset }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 max-w-xl mx-auto text-center">
      <div className="w-16 h-16 rounded-full bg-[#eaf3de] flex items-center justify-center mx-auto mb-5">
        <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8">
          <circle cx="16" cy="16" r="14" fill="#2d8a47" />
          <path d="M10 16.5l4.5 4.5 7.5-9" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 className="font-['Sora'] text-2xl font-bold text-[#1a2e1c] mb-1.5">
        Pickup Request Submitted!
      </h2>
      <p className="text-sm text-gray-500 mb-1">
        Your request has been received. A collector will be assigned shortly.
      </p>
      <span className="inline-block bg-[#eaf3de] text-[#2d8a47] font-semibold text-sm px-4 py-1.5 rounded-full my-3">
        Ref: #{refNumber}
      </span>
      <p className="text-xs text-gray-400 mb-6">
        You'll receive a confirmation on{" "}
        <strong className="text-gray-600">{phone}</strong>
      </p>
      <button
        onClick={onReset}
        className="bg-[#2d8a47] text-white text-sm font-medium px-6 py-2.5 rounded-lg hover:bg-[#256e3a] transition-colors"
      >
        Submit Another Request
      </button>
    </div>
  );
}

export default function RequestPickup() {
  const { user } = useAuth();
  const { addRequest } = useRequests();
  const todayStr = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    address: user?.address || "",
    wasteType: "",
    weight: "",
    date: "",
    timeSlot: "",
    notes: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [refNumber, setRefNumber] = useState("");

  const wasteTypes = [
    { value: "Plastic", label: "Recyclable - Plastic" },
    { value: "Organic", label: "Organic / Kitchen Waste" },
    { value: "Metal", label: "Recyclable - Metal" },
    { value: "Electronic", label: "Electronic Waste (E-Waste)" },
    { value: "Construction", label: "Construction Debris" },
    { value: "Hazardous", label: "Hazardous Material" },
  ];

  const weightRanges = [
    { value: "lt5", label: "Less than 5 kg" },
    { value: "5-15", label: "5 – 15 kg" },
    { value: "15-30", label: "15 – 30 kg" },
    { value: "30-60", label: "30 – 60 kg" },
    { value: "gt60", label: "More than 60 kg" },
  ];

  const timeSlots = [
    { value: "morning", label: "Morning (6am – 10am)" },
    { value: "midday", label: "Midday (10am – 2pm)" },
    { value: "afternoon", label: "Afternoon (2pm – 6pm)" },
    { value: "evening", label: "Evening (6pm – 8pm)" },
  ];

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function validate() {
    const newErrors = {};
    if (form.fullName.trim().length < 2)
      newErrors.fullName = "Please enter your full name.";
    if (!/^(\+977[\s-]?)?9[78]\d{8}$/.test(form.phone.replace(/\s/g, "")))
      newErrors.phone = "Enter a valid Nepali phone number (e.g. 9812345678).";
    if (form.address.trim().length < 4)
      newErrors.address = "Please enter your location or address.";
    if (!form.wasteType) newErrors.wasteType = "Please select a waste type.";
    if (!form.weight) newErrors.weight = "Please select an approximate weight.";
    if (!form.date || form.date < todayStr)
      newErrors.date = "Please select today or a future date.";
    return newErrors;
  }

  function handleSubmit() {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      const id = addRequest(form);
      setRefNumber(id);
      setSubmitting(false);
      setSubmitted(true);
    }, 1200);
  }

  function handleReset() {
    setForm({
      fullName: user?.fullName || "",
      phone: user?.phone || "",
      address: user?.address || "",
      wasteType: "",
      weight: "",
      date: todayStr,
      timeSlot: "morning",
      notes: "",
    });
    setErrors({});
    setSubmitted(false);
    setRefNumber("");
  }

  return (
    <>
      <p className="text-center text-[13px] text-gray-500 mb-2">
        <a href="/" className="text-[#2d8a47] hover:underline">Home</a>
        {" › "}
        Request Pickup
      </p>

      <h1 className="font-['Sora'] text-[28px] font-bold text-[#1a2e1c] text-center tracking-tight mb-1.5">
        Request New Pickup
      </h1>
      <p className="text-sm text-gray-500 text-center mb-8">
        Fill in the details below to schedule a waste or recycling collection.
      </p>

      {submitted ? (
        <SuccessScreen refNumber={refNumber} phone={form.phone} onReset={handleReset} />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 max-w-xl mx-auto">
          <div className="grid grid-cols-2 gap-4 mb-5">
            <Field label="Full Name" error={errors.fullName}>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                className={`${inputBase} ${errors.fullName ? inputError : inputNormal}`}
              />
            </Field>
            <Field label="Phone Number" error={errors.phone}>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+977 98XXXXXXXX"
                className={`${inputBase} ${errors.phone ? inputError : inputNormal}`}
              />
            </Field>
          </div>

          <div className="mb-5">
            <Field label="Location / Address" error={errors.address}>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="e.g. Thamel, Kathmandu"
                className={`${inputBase} ${errors.address ? inputError : inputNormal}`}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <Field label="Waste Type" error={errors.wasteType}>
              <select
                name="wasteType"
                value={form.wasteType}
                onChange={handleChange}
                className={`${inputBase} ${chevron} ${errors.wasteType ? inputError : inputNormal}`}
              >
                <option value="">Select Type</option>
                {wasteTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Approximate Weight" error={errors.weight}>
              <select
                name="weight"
                value={form.weight}
                onChange={handleChange}
                className={`${inputBase} ${chevron} ${errors.weight ? inputError : inputNormal}`}
              >
                <option value="">Select Range</option>
                {weightRanges.map((w) => (
                  <option key={w.value} value={w.value}>{w.label}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <Field label="Preferred Date" error={errors.date}>
              <input
                type="date"
                name="date"
                value={form.date}
                min={todayStr}
                onChange={handleChange}
                className={`${inputBase} ${errors.date ? inputError : inputNormal} cursor-pointer`}
              />
            </Field>
            <Field label="Preferred Time Slot">
              <select
                name="timeSlot"
                value={form.timeSlot}
                onChange={handleChange}
                className={`${inputBase} ${chevron} ${inputNormal}`}
              >
                <option value="">Select Time</option>
                {timeSlots.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mb-6">
            <Field label="Additional Notes" optional>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Any special instructions for the collector..."
                rows={3}
                className={`${inputBase} ${inputNormal} resize-y min-h-[88px] leading-relaxed`}
              />
            </Field>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2.5 bg-[#2d8a47] disabled:bg-[#9dc7a8] text-white font-semibold text-[15px] rounded-xl py-3.5 hover:bg-[#256e3a] active:scale-[0.99] transition-all"
          >
            {submitting ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <span className="opacity-70">Submitting…</span>
              </>
            ) : (
              <span>Submit Request →</span>
            )}
          </button>
        </div>
      )}
    </>
  );
}