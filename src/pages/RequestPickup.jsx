import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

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

function SuccessScreen({ refNumber, onReset }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 max-w-xl mx-auto text-center">
      <div className="w-16 h-16 rounded-full bg-[#eaf3de] flex items-center justify-center mx-auto mb-5">
        <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8">
          <circle cx="16" cy="16" r="14" fill="#2d8a47" />
          <path
            d="M10 16.5l4.5 4.5 7.5-9"
            stroke="#fff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h2 className="font-heading text-2xl font-bold text-[#1a2e1c] mb-1.5">
        Pickup Request Submitted!
      </h2>
      <p className="text-sm text-gray-500 mb-1">
        Your request has been saved to the live database successfully.
      </p>
      <span className="inline-block bg-[#eaf3de] text-[#2d8a47] font-semibold text-sm px-4 py-1.5 rounded-full my-3">
        Request ID: #{refNumber}
      </span>
      <div className="mb-6"></div>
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
  const todayStr = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    fullName: user?.fullName || user?.name || user?.username || "",
    phone: user?.phone || "",
    user_address_id: "",
    category_id: "",
    estimated_weight_kg: "",
    date: todayStr,
    timeSlot: "morning",
    notes: "",
  });

  const [userAddresses, setUserAddresses] = useState([]);
  const [wasteCategories, setWasteCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [refNumber, setRefNumber] = useState("");

  const timeSlots = [
    { value: "morning", label: "Morning (6am – 10am)" },
    { value: "midday", label: "Midday (10am – 2pm)" },
    { value: "afternoon", label: "Afternoon (2pm – 6pm)" },
    { value: "evening", label: "Evening (6pm – 8pm)" },
  ];

  // Fetch dynamic addresses and categories from backend schemas on load
  useEffect(() => {
    async function fetchFormOptions() {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const [addrRes, catRes] = await Promise.all([
          axios
            .get("/api/locations/user-addresses", {
              headers,
            })
            .catch(() => ({ data: [] })),
          axios
            .get("/api/collections/categories", {
              headers,
            })
            .catch(() => ({ data: [] })),
        ]);

        setUserAddresses(addrRes.data || []);
        setWasteCategories(catRes.data || []);
      } catch (err) {
        console.error("Error setting options:", err);
      }
    }
    fetchFormOptions();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function validate() {
    const newErrors = {};
    if (!form.fullName) newErrors.fullName = "Please enter full name.";
    if (!form.category_id)
      newErrors.category_id = "Please select a waste category.";
    if (!form.estimated_weight_kg || isNaN(form.estimated_weight_kg))
      newErrors.estimated_weight_kg = "Enter estimated weight (numeric kg).";
    if (!form.date || form.date < todayStr)
      newErrors.date = "Select a valid pick up date.";
    return newErrors;
  }

  async function handleSubmit() {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");

      // Combine date string and time slot into a clean Timestamp format
      const preferredTimestamp = `${form.date} ${form.timeSlot === "morning" ? "08:00:00" : form.timeSlot === "midday" ? "12:00:00" : "16:00:00"}`;

      const payload = {
        category_id: parseInt(form.category_id),
        user_address_id: parseInt(form.user_address_id) || 1, // Fallback if relational mapping is direct
        estimated_weight_kg: parseFloat(form.estimated_weight_kg),
        preferred_pickup_time: preferredTimestamp,
        notes: form.notes,
      };

      const response = await axios.post(
        "/api/collections/requests",
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      setRefNumber(response.data?.id || "Recived");
      setSubmitting(false);
      setSubmitted(true);
    } catch (err) {
      setSubmitting(false);
      setErrors({ global: "Failed to post data records to Flask API server." });
    }
  }

  function handleReset() {
    setForm({
      fullName: user?.fullName || user?.name || user?.username || "",
      phone: user?.phone || "",
      user_address_id: "",
      category_id: "",
      estimated_weight_kg: "",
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
        <a href="/" className="text-[#2d8a47] hover:underline">
          Home
        </a>
        {" › "}
        Request Pickup
      </p>

      <h1 className="font-heading text-[28px] font-bold text-[#1a2e1c] text-center tracking-tight mb-1.5">
        Request New Pickup
      </h1>
      <p className="text-sm text-gray-500 text-center mb-8">
        Fill in the details below to schedule a live database collection
        request.
      </p>

      {errors.global && (
        <div className="max-w-xl mx-auto mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center">
          {errors.global}
        </div>
      )}

      {submitted ? (
        <SuccessScreen refNumber={refNumber} onReset={handleReset} />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 max-w-xl mx-auto">
          <div className="grid grid-cols-2 gap-4 mb-5">
            <Field label="Full Name" error={errors.fullName}>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Enter full name"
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
            <Field
              label="Location / Address Selection"
              error={errors.user_address_id}
            >
              <select
                name="user_address_id"
                value={form.user_address_id}
                onChange={handleChange}
                className={`${inputBase} ${chevron} ${inputNormal}`}
              >
                <option value="">Default Address Layout Profile</option>
                {userAddresses.map((addr) => (
                  <option key={addr.id} value={addr.id}>
                    {addr.street_address || `Address Profile #${addr.id}`}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <Field label="Waste Category Selection" error={errors.category_id}>
              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                className={`${inputBase} ${chevron} ${errors.category_id ? inputError : inputNormal}`}
              >
                <option value="">Select Category</option>
                {wasteCategories.length > 0 ? (
                  wasteCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="1">Plastic Recyclables</option>
                    <option value="2">Organic Household</option>
                    <option value="3">Electronic Goods</option>
                  </>
                )}
              </select>
            </Field>
            <Field
              label="Estimated Weight (in Kg)"
              error={errors.estimated_weight_kg}
            >
              <input
                type="number"
                name="estimated_weight_kg"
                value={form.estimated_weight_kg}
                onChange={handleChange}
                placeholder="e.g. 12"
                className={`${inputBase} ${errors.estimated_weight_kg ? inputError : inputNormal}`}
              />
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
                {timeSlots.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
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
