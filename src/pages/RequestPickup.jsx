import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL = "/api";

const timeSlots = [
  { value: "08:00:00", label: "Morning", detail: "6:00 AM – 10:00 AM" },
  { value: "12:00:00", label: "Midday", detail: "10:00 AM – 2:00 PM" },
  { value: "16:00:00", label: "Afternoon", detail: "2:00 PM – 6:00 PM" },
  { value: "18:00:00", label: "Evening", detail: "6:00 PM – 8:00 PM" },
];

function Field({ label, optional, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-gray-700">
        {label}
        {optional && (
          <span className="ml-1 font-normal text-gray-400">(optional)</span>
        )}
      </label>
      {children}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}

const inputBase =
  "w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-[#2d8a47] focus:ring-4 focus:ring-[#2d8a47]/10 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";
const inputError = "border-red-400 ring-2 ring-red-100";
const inputNormal = "border-gray-200 shadow-sm";
const chevron =
  "appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")] bg-no-repeat bg-[right_14px_center] pr-10";

function SavedAddressCard({ address, loading }) {
  return (
    <section className="theme-dark-gradient-panel overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white">
      <div className="flex items-start gap-3 px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#2d8a47] text-white shadow-sm shadow-emerald-900/15">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="font-heading text-base font-bold text-[#1a2e1c]">
              Pickup address
            </h2>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-[#2d8a47]">
              Saved address
            </span>
          </div>
          {loading ? (
            <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-emerald-100" />
          ) : address ? (
            <p className="mt-1 text-sm leading-relaxed text-gray-600">
              {address.label}
            </p>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-red-600">
              No saved address was found for your account. Add an address before
              requesting a pickup.
            </p>
          )}
        </div>
      </div>
      <div className="border-t border-emerald-100 bg-white/60 px-5 py-2.5 text-xs text-gray-500 sm:px-6">
        This request will use your saved default address.
      </div>
    </section>
  );
}

function SuccessScreen({ requestId, onReset }) {
  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-emerald-100 bg-white text-center shadow-xl shadow-emerald-950/5">
      <div className="h-1.5 bg-gradient-to-r from-emerald-700 via-emerald-500 to-lime-400" />
      <div className="px-6 py-11 sm:px-12">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-[#2d8a47]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8"
          >
            <path d="m5 12 4.5 4.5L19.5 7" />
          </svg>
        </div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#2d8a47]">
          Request received
        </p>
        <h2 className="font-heading text-3xl font-bold text-[#1a2e1c]">
          Pickup scheduled
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-gray-500">
          Your request is pending confirmation. We will assign a collector for
          your saved pickup address.
        </p>
        <span className="mt-6 inline-flex rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-[#2d8a47] ring-1 ring-inset ring-emerald-100">
          Request #{requestId}
        </span>
        <button
          type="button"
          onClick={onReset}
          className="mt-8 block w-full rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-[#2d8a47] transition-colors hover:bg-emerald-50"
        >
          Submit another request
        </button>
      </div>
    </div>
  );
}

export default function RequestPickup() {
  const todayStr = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    category_id: "",
    estimated_weight_kg: "",
    date: todayStr,
    timeSlot: timeSlots[0].value,
    notes: "",
  });
  const [savedAddress, setSavedAddress] = useState(null);
  const [wasteCategories, setWasteCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [requestId, setRequestId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchRequestForm() {
      const token = localStorage.getItem("token");
      if (!token) {
        if (!cancelled) {
          setLoadError("Please sign in before requesting a pickup.");
          setLoading(false);
        }
        return;
      }

      try {
        const response = await axios.get(`${API_BASE_URL}/collections/request-form`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) {
          setSavedAddress(response.data.address);
          setWasteCategories(response.data.categories || []);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error.response?.data?.error ||
              "Unable to load your saved pickup details. Please try again.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRequestForm();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    if (errors[name] || errors.global) {
      setErrors((previous) => ({ ...previous, [name]: "", global: "" }));
    }
  }

  function validate() {
    const validationErrors = {};
    const weight = Number(form.estimated_weight_kg);

    if (!savedAddress) {
      validationErrors.global =
        "A saved address is required before you can submit a pickup request.";
    }
    if (!form.category_id) {
      validationErrors.category_id = "Please select a waste category.";
    }
    if (!Number.isFinite(weight) || weight <= 0 || weight > 9999.99) {
      validationErrors.estimated_weight_kg =
        "Enter a weight between 0.01 and 9999.99 kg.";
    }
    if (!form.date || form.date < todayStr) {
      validationErrors.date = "Select today or a future pickup date.";
    }

    return validationErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_BASE_URL}/collections/requests`,
        {
          category_id: Number(form.category_id),
          estimated_weight_kg: Number(form.estimated_weight_kg),
          preferred_pickup_time: `${form.date}T${form.timeSlot}`,
          notes: form.notes.trim() || null,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setRequestId(response.data.request.id);
      setSubmitted(true);
    } catch (error) {
      const serverErrors = error.response?.data?.errors;
      setErrors({
        ...(serverErrors || {}),
        global:
          error.response?.data?.error ||
          "Unable to submit your pickup request. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setForm({
      category_id: "",
      estimated_weight_kg: "",
      date: todayStr,
      timeSlot: timeSlots[0].value,
      notes: "",
    });
    setErrors({});
    setSubmitted(false);
    setRequestId("");
  }

  if (submitted) {
    return <SuccessScreen requestId={requestId} onReset={handleReset} />;
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="mb-7 text-center sm:mb-9">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#2d8a47] ring-1 ring-inset ring-emerald-100">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2d8a47]" />
          SCHEDULE A COLLECTION
        </div>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#1a2e1c] sm:text-4xl">
          Request a pickup
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-gray-500">
          Choose your waste and preferred collection time. Your account’s saved
          address will be used automatically.
        </p>
      </header>

      {loadError && (
        <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </div>
      )}
      {errors.global && (
        <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errors.global}
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl shadow-emerald-950/5">
        <div className="h-1.5 bg-gradient-to-r from-emerald-800 via-[#2d8a47] to-lime-400" />
        <div className="space-y-7 p-5 sm:p-8">
          <SavedAddressCard address={savedAddress} loading={loading} />

          <form onSubmit={handleSubmit} className="space-y-6">
            <section>
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-[#2d8a47]">
                  1
                </span>
                <div>
                  <h2 className="font-heading text-lg font-bold text-[#1a2e1c]">
                    What are you recycling?
                  </h2>
                  <p className="text-xs text-gray-500">
                    Select the primary waste category and estimated amount.
                  </p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Waste category" error={errors.category_id}>
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    disabled={loading || wasteCategories.length === 0}
                    className={`${inputBase} ${chevron} ${
                      errors.category_id ? inputError : inputNormal
                    }`}
                  >
                    <option value="">
                      {loading ? "Loading categories..." : "Select category"}
                    </option>
                    {wasteCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.category_name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Estimated weight (kg)"
                  error={errors.estimated_weight_kg}
                >
                  <input
                    type="number"
                    name="estimated_weight_kg"
                    value={form.estimated_weight_kg}
                    onChange={handleChange}
                    min="0.01"
                    max="9999.99"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="e.g. 4.5"
                    className={`${inputBase} ${
                      errors.estimated_weight_kg ? inputError : inputNormal
                    }`}
                  />
                </Field>
              </div>
            </section>

            <div className="border-t border-gray-100" />

            <section>
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-[#2d8a47]">
                  2
                </span>
                <div>
                  <h2 className="font-heading text-lg font-bold text-[#1a2e1c]">
                    When should we collect it?
                  </h2>
                  <p className="text-xs text-gray-500">
                    Pick a date and time window that suits you.
                  </p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Preferred date" error={errors.date}>
                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    min={todayStr}
                    onChange={handleChange}
                    className={`${inputBase} ${
                      errors.date ? inputError : inputNormal
                    } cursor-pointer`}
                  />
                </Field>
                <Field label="Preferred time slot">
                  <select
                    name="timeSlot"
                    value={form.timeSlot}
                    onChange={handleChange}
                    className={`${inputBase} ${chevron} ${inputNormal}`}
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label} · {slot.detail}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </section>

            <div className="border-t border-gray-100" />

            <section>
              <Field label="Additional notes" optional>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  maxLength={1000}
                  rows={4}
                  placeholder="For example, leave the bags at the gate or call on arrival."
                  className={`${inputBase} ${inputNormal} min-h-[112px] resize-y leading-relaxed`}
                />
              </Field>
            </section>

            <button
              type="submit"
              disabled={submitting || loading || !savedAddress}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2d8a47] py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-emerald-900/15 transition-all hover:bg-[#256e3a] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#9dc7a8] disabled:shadow-none"
            >
              {submitting ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin"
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
                  Submitting request…
                </>
              ) : (
                <>
                  Submit pickup request
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
