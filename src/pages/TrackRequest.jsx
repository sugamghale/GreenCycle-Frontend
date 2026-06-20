import { useState } from "react";
import { useRequests } from "../context/RequestsContext.jsx";

const TimelineStep = ({ label, time, status }) => {
  const isDone = status === "done";
  const isActive = status === "active";
  const isUpcoming = status === "upcoming";

  return (
    <li className="flex gap-4 items-start pb-5 last:pb-0 relative">
      <div
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 relative z-10 mt-0.5
          ${isDone ? "bg-[#2d8a47] border-[#2d8a47]" : ""}
          ${isActive ? "bg-white border-[#2d8a47] ring-4 ring-[#d1fae5]" : ""}
          ${isUpcoming ? "bg-[#f5f0e8] border-[#d4cfc5]" : ""}
        `}
      >
        {isDone && (
          <svg viewBox="0 0 12 12" className="w-3 h-3 stroke-white fill-none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="2,6 5,9 10,3" />
          </svg>
        )}
        {isActive && <span className="w-2.5 h-2.5 rounded-full bg-[#2d8a47] animate-pulse" />}
      </div>
      <div>
        <p className={`text-sm font-medium ${isUpcoming ? "text-gray-400" : "text-[#1a2e1c]"}`}>
          {label}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">{time}</p>
      </div>
    </li>
  );
};

// Map a request's live status to a timeline progression.
function buildTimeline(status) {
  const stages = ["Pending", "Assigned", "On the Way", "Collected"];
  const idx = stages.indexOf(status);

  const labels = [
    { label: "Request Confirmed", time: "Submitted" },
    { label: "Collector Assigned", time: idx >= 1 ? "Assigned" : "Pending" },
    { label: "En Route to Pickup", time: idx >= 2 ? "On the way" : "Pending" },
    { label: "Pickup Completed", time: idx >= 3 ? "Completed" : "Pending" },
  ];

  return labels.map((l, i) => ({
    ...l,
    status: i < idx ? "done" : i === idx ? "active" : "upcoming",
  }));
}

export default function TrackRequest() {
  const { getById } = useRequests();
  const [inputVal, setInputVal] = useState("");
  const [state, setState] = useState("idle"); // idle | loading | found | notfound
  const [result, setResult] = useState(null);
  const [searchedId, setSearchedId] = useState("");

  const handleTrack = () => {
    const raw = inputVal.trim().toUpperCase().replace("#", "");
    if (!raw) return;
    setSearchedId(raw);
    setState("loading");
    setTimeout(() => {
      const found = getById(raw);
      if (found) {
        setResult(found);
        setState("found");
      } else {
        setState("notfound");
      }
    }, 900);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleTrack();
  };

  return (
    <div className="pb-16" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="text-xs text-gray-400 mb-4">
        <span className="hover:text-gray-600 cursor-pointer">Home</span>
        <span className="mx-1">›</span>
        <span className="text-gray-500 font-medium">Track Request</span>
      </div>

      <div className="max-w-2xl">
        <h1 className="text-[26px] font-semibold text-[#1a2e1c] tracking-tight mb-1.5" style={{ fontFamily: "'Sora', sans-serif" }}>
          Track Your Request
        </h1>
        <p className="text-sm text-gray-400 mb-6">
          Enter your Request ID to check live collection status.
        </p>

        <div className="flex gap-2.5 mb-8">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="#GMS12345"
            maxLength={12}
            className="flex-1 h-[46px] rounded-xl border-[1.5px] border-[#d4cfc5] bg-white px-4 text-sm text-[#1a2e1c] outline-none focus:border-[#2d8a47] transition-colors placeholder-gray-300"
          />
          <button
            onClick={handleTrack}
            disabled={state === "loading"}
            className="h-[46px] px-5 bg-[#2d8a47] hover:bg-[#246e39] disabled:bg-[#9dc9aa] text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-default whitespace-nowrap"
          >
            {state === "loading" ? (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <>Track <span className="text-base">→</span></>
            )}
          </button>
        </div>

        {state === "loading" && (
          <div className="text-center py-12">
            <div className="w-9 h-9 border-[3px] border-[#d1fae5] border-t-[#2d8a47] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-gray-400">Looking up request...</p>
          </div>
        )}

        {state === "found" && result && (
          <div className="flex flex-col gap-3.5">
            <div className="bg-white rounded-2xl border border-[#e5e0d8] p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-[15px] font-semibold text-[#1a2e1c]" style={{ fontFamily: "'Sora', sans-serif" }}>
                    #{result.id}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {result.type} Waste · {result.location}, Kathmandu
                  </p>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  {result.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Scheduled", value: `${result.date}, ${result.timeSlot}` },
                  { label: "Location", value: result.location },
                  { label: "Waste Type", value: result.type },
                  { label: "Weight Est.", value: result.weight },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
                    <p className="text-[13px] font-medium text-gray-600">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#e5e0d8] p-5">
              <p className="text-[15px] font-semibold text-[#1a2e1c] mb-5" style={{ fontFamily: "'Sora', sans-serif" }}>
                Collection Status
              </p>
              <ul className="relative">
                <div className="absolute left-[11px] top-1.5 bottom-1.5 w-px bg-[#d4cfc5]" />
                {buildTimeline(result.status).map((step) => (
                  <TimelineStep key={step.label} {...step} />
                ))}
              </ul>
            </div>

            {result.collector && (
              <div className="bg-white rounded-2xl border border-[#e5e0d8] p-5">
                <p className="text-[15px] font-semibold text-[#1a2e1c] mb-4" style={{ fontFamily: "'Sora', sans-serif" }}>
                  Assigned Collector
                </p>
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-11 h-11 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-semibold text-sm flex-shrink-0"
                    style={{ fontFamily: "'Sora', sans-serif" }}
                  >
                    {result.collector.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#1a2e1c]">{result.collector}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Assigned Collector</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {state === "notfound" && (
          <div className="bg-white rounded-2xl border border-[#e5e0d8] p-5">
            <div className="text-center py-8">
              <div className="text-5xl mb-4 text-[#d4cfc5]">🔍</div>
              <p className="text-base font-semibold text-[#1a2e1c] mb-2" style={{ fontFamily: "'Sora', sans-serif" }}>
                Request not found
              </p>
              <p className="text-sm text-gray-400">
                No request matches{" "}
                <span className="font-medium text-gray-600">#{searchedId}</span>.
                Double-check the ID on your confirmation SMS or email.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}