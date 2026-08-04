import { useState } from "react";
import axios from "axios";
import { formatNepalDateTime } from "../utils/nepalDateTime.js";

const API_BASE_URL = "/api";

const TimelineStep = ({ label, time, status, isLast }) => {
  const isDone = status === "done";
  const isActive = status === "active";
  const isUpcoming = status === "upcoming";

  return (
    <li className="flex gap-4 items-start relative">
      {/* Connector line */}
      {!isLast && (
        <div
          className={`absolute left-[11px] top-7 bottom-0 w-0.5 ${
            isDone ? "bg-emerald-400" : "bg-gray-200"
          }`}
        />
      )}

      {/* Node */}
      <div
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 relative z-10 mt-0.5 transition-all duration-300
          ${isDone ? "bg-emerald-600 border-emerald-600 shadow-sm shadow-emerald-200" : ""}
          ${isActive ? "bg-white border-emerald-600 ring-4 ring-emerald-100" : ""}
          ${isUpcoming ? "bg-gray-50 border-gray-200" : ""}
        `}
      >
        {isDone && (
          <svg
            viewBox="0 0 12 12"
            className="w-3 h-3 stroke-white fill-none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="2,6 5,9 10,3" />
          </svg>
        )}
        {isActive && (
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
        )}
      </div>

      {/* Content */}
      <div className="pb-6">
        <p
          className={`text-sm font-medium ${
            isUpcoming ? "text-gray-400" : "text-emerald-950"
          }`}
        >
          {label}
        </p>
        <p
          className={`text-xs mt-0.5 ${
            isUpcoming ? "text-gray-300" : "text-gray-400"
          }`}
        >
          {time}
        </p>
      </div>
    </li>
  );
};

const STATUS_LABELS = {
  pending: "Pending",
  assigned: "Assigned",
  on_the_way: "On the Way",
  collected: "Collected",
};

function formatDateTime(value, fallback = "Waiting") {
  return formatNepalDateTime(
    value,
    {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    },
    fallback,
  );
}

function formatDate(value) {
  return formatNepalDateTime(
    value,
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
    "—",
    "schedule",
  );
}

function formatTime(value) {
  return formatNepalDateTime(
    value,
    {
      hour: "numeric",
      minute: "2-digit",
    },
    "—",
    "schedule",
  );
}

function buildTimeline(request) {
  const stages = ["pending", "assigned", "on_the_way", "collected"];
  const idx = Math.max(stages.indexOf(request.statusKey), 0);
  const assignment = request.assignment;

  const labels = [
    {
      label: "Request Confirmed",
      time: formatDateTime(request.created_at, "Submitted successfully"),
    },
    {
      label: "Collector Assigned",
      time: assignment?.assigned_at
        ? formatDateTime(assignment.assigned_at)
        : "Waiting for assignment",
    },
    {
      label: "En Route to Pickup",
      time:
        idx >= 2
          ? formatDateTime(request.updated_at, "Collector on the way")
          : "Waiting",
    },
    {
      label: "Pickup Completed",
      time: assignment?.completed_at
        ? formatDateTime(assignment.completed_at)
        : idx >= 3
          ? formatDateTime(request.updated_at, "Successfully collected")
          : "Waiting",
    },
  ];

  return labels.map((label, index) => ({
    ...label,
    status: index < idx ? "done" : index === idx ? "active" : "upcoming",
  }));
}

function toDisplayRequest(request) {
  return {
    ...request,
    statusKey: request.status || "pending",
    status: STATUS_LABELS[request.status] || "Pending",
    type: request.category?.name || "Unavailable category",
    location: request.address?.label || "Saved address",
    date: formatDate(request.preferred_pickup_time),
    timeSlot: formatTime(request.preferred_pickup_time),
    weight:
      request.estimated_weight_kg === null ||
      request.estimated_weight_kg === undefined
        ? "Not provided"
        : `${request.estimated_weight_kg} kg`,
    collector: request.assignment?.collector?.name || null,
  };
}

export default function TrackRequest() {
  const [inputVal, setInputVal] = useState("");
  const [state, setState] = useState("idle"); // idle | loading | found | notfound | error
  const [result, setResult] = useState(null);
  const [searchedId, setSearchedId] = useState("");
  const [searchError, setSearchError] = useState("");

  async function handleTrack() {
    const raw = inputVal.trim().replace(/^#/, "");
    if (!raw) return;

    setSearchedId(raw);
    setResult(null);
    setSearchError("");

    if (!/^\d+$/.test(raw)) {
      setState("error");
      setSearchError("Request IDs are numeric. Enter the number shown after submitting your pickup request.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setState("error");
      setSearchError("Please sign in to track your pickup requests.");
      return;
    }

    setState("loading");
    try {
      const response = await axios.get(
        `${API_BASE_URL}/collections/requests/${Number(raw)}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setResult(toDisplayRequest(response.data.request));
      setState("found");
    } catch (error) {
      if (error.response?.status === 404) {
        setState("notfound");
      } else {
        setState("error");
        setSearchError(
          error.response?.data?.error ||
            "Unable to load this request. Please try again.",
        );
      }
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") handleTrack();
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
          <a href="/" className="text-emerald-700 hover:text-emerald-800 transition-colors">
            Home
          </a>
          <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
          <span className="text-gray-500 font-medium">Track Request</span>
        </div>

        <h1 className="font-heading text-3xl font-bold text-emerald-950 tracking-tight mb-2">
          Track Your Request
        </h1>
        <p className="text-sm text-gray-500 leading-relaxed">
          Enter your Request ID to check the live collection status and timeline.
        </p>
      </div>

      {/* Search bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4.5 h-4.5"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <input
              type="text"
              inputMode="numeric"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter request ID (e.g. 42)"
              maxLength={10}
              className="w-full h-12 rounded-xl border border-gray-200 bg-gray-50/50 pl-11 pr-4 text-sm text-emerald-950 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 focus:bg-white transition-all placeholder:text-gray-400"
            />
          </div>
          <button
            onClick={handleTrack}
            disabled={state === "loading"}
            className="h-12 px-6 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-300 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all duration-200 active:scale-[0.98] shadow-sm shadow-emerald-900/10 whitespace-nowrap"
          >
            {state === "loading" ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Track
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>

      {state === "error" && (
        <div className="bg-red-50 rounded-2xl border border-red-100 p-5 mb-6 text-sm text-red-700">
          {searchError}
        </div>
      )}

      {/* Loading state */}
      {state === "loading" && (
        <div className="text-center py-16">
          <div className="w-10 h-10 border-[3px] border-emerald-100 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-400 font-medium">
            Looking up your request…
          </p>
        </div>
      )}

      {/* Found state */}
      {state === "found" && result && (
        <div className="space-y-4 animate-in fade-in">
          {/* Request details card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50 bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-4.5 h-4.5 text-emerald-700"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M3 9h18M9 21V9" />
                  </svg>
                </div>
                <div>
                  <p className="font-heading text-sm font-bold text-emerald-950">
                    #{result.id}
                  </p>
                  <p className="text-xs text-gray-400">
                    {result.type} Waste · {result.location}
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                  result.status === "Collected"
                    ? "bg-emerald-100 text-emerald-800"
                    : result.status === "Pending"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-blue-50 text-blue-700"
                }`}
              >
                {result.status}
              </span>
            </div>

            <div className="px-6 py-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {[
                  {
                    label: "Scheduled",
                    value: `${result.date}`,
                    sub: result.timeSlot,
                  },
                  {
                    label: "Location",
                    value: result.location,
                    sub: result.address?.local_body || "Saved address",
                  },
                  { label: "Waste Type", value: result.type, sub: "Category" },
                  { label: "Weight", value: result.weight, sub: "Estimated" },
                ].map(({ label, value, sub }) => (
                  <div key={label}>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold mb-1">
                      {label}
                    </p>
                    <p className="text-sm font-semibold text-emerald-950">
                      {value}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Timeline card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-4 h-4 text-emerald-700"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <h3 className="font-heading text-[15px] font-bold text-emerald-950">
                Collection Timeline
              </h3>
            </div>

            <ul className="ml-0.5">
              {buildTimeline(result).map((step, i, arr) => (
                <TimelineStep
                  key={step.label}
                  {...step}
                  isLast={i === arr.length - 1}
                />
              ))}
            </ul>
          </div>

          {/* Collector card */}
          {result.collector && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-4 h-4 text-emerald-700"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-4 4-7 8-7s8 3 8 7" />
                  </svg>
                </div>
                <h3 className="font-heading text-[15px] font-bold text-emerald-950">
                  Assigned Collector
                </h3>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 font-bold text-sm font-heading">
                  {result.collector
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-950">
                    {result.collector}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Verified GreenCycle Collector
                  </p>
                </div>
                <div className="ml-auto">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Active
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Not found state */}
      {state === "notfound" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-5">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="w-8 h-8 text-gray-300"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" strokeLinecap="round" />
                <path d="M8 11h6" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="font-heading text-lg font-bold text-emerald-950 mb-2">
              Request Not Found
            </h3>
            <p className="text-sm text-gray-400 max-w-sm mx-auto leading-relaxed">
              No request matches{" "}
              <span className="font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                #{searchedId}
              </span>
              . Please double-check the ID from your confirmation SMS or email.
            </p>
            <button
              onClick={() => {
                setState("idle");
                setInputVal("");
              }}
              className="mt-6 text-sm font-medium text-emerald-700 hover:text-emerald-800 hover:underline transition-colors"
            >
              ← Try another ID
            </button>
          </div>
        </div>
      )}

      {/* Idle state — helpful tips */}
      {state === "idle" && (
        <div className="theme-dark-gradient-panel bg-gradient-to-br from-emerald-50/50 to-white rounded-2xl border border-emerald-100/50 p-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-4 h-4 text-emerald-700"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-emerald-950 mb-1">
                How to find your Request ID
              </p>
              <ul className="text-xs text-gray-500 space-y-1.5 leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-emerald-400" />
                  Check your email confirmation after submitting a pickup request
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-emerald-400" />
                  Look for the ID in your SMS notification
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-emerald-400" />
                  Format: alphanumeric code (e.g. GMS12345)
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
