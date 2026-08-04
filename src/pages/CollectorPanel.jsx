import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { formatNepalDateTime, isNepalToday } from "../utils/nepalDateTime.js";
import Profile from "./profile.jsx";

const API_BASE_URL = "/api";

const NAV_ITEMS = [
  { key: "dashboard", label: "Overview", icon: DashboardIcon },
  { key: "tasks", label: "Tasks", icon: TaskIcon },
  { key: "completed", label: "History", icon: CheckIcon },
  { key: "profile", label: "Profile", icon: UserIcon },
];

const TITLES = {
  dashboard: "Collector overview",
  tasks: "My assigned tasks",
  completed: "Task history",
  profile: "My profile",
};

const TERMINAL_TASK_STATUSES = new Set([
  "collected",
  "customer_unreachable",
  "wrong_order",
]);

const STATUS_DETAILS = {
  assigned: {
    label: "Assigned",
    textClass: "text-violet-700",
    badgeClass: "bg-violet-50 text-violet-700 ring-violet-100",
  },
  on_the_way: {
    label: "On the way",
    textClass: "text-sky-700",
    badgeClass: "bg-sky-50 text-sky-700 ring-sky-100",
  },
  collected: {
    label: "Collected",
    textClass: "text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  customer_unreachable: {
    label: "Customer unreachable",
    textClass: "text-amber-800",
    badgeClass: "bg-amber-50 text-amber-800 ring-amber-100",
  },
  wrong_order: {
    label: "Wrong order",
    textClass: "text-rose-700",
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-100",
  },
};

function DashboardIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="7" height="8" rx="1.5" fill="currentColor" opacity=".9" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" fill="currentColor" opacity=".55" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" fill="currentColor" opacity=".75" />
      <rect x="3" y="15" width="7" height="6" rx="1.5" fill="currentColor" opacity=".4" />
    </svg>
  );
}

function TaskIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="m8 12 2.4 2.4L16.5 8.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M5 12.5 9.5 17 19 7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UserIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20c.8-3.8 3.7-6 7.5-6s6.7 2.2 7.5 6" strokeLinecap="round" />
    </svg>
  );
}

function LocationIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M20 10c0 5.5-8 10-8 10S4 15.5 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function ClockIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.5 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WeightIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <path d="M7 8h10l3 11H4L7 8Z" strokeLinejoin="round" />
      <path d="M9 8a3 3 0 0 1 6 0M12 12v3m0 0 2-1.5M12 15l-2-1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M5 12h14m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function taskErrorMessage(error, fallback = "Unable to load your tasks. Please try again.") {
  return error.response?.data?.error || error.response?.data?.message || fallback;
}

function statusDetails(status) {
  return STATUS_DETAILS[status] || {
    label: status ? status.replaceAll("_", " ") : "Pending",
    textClass: "text-slate-600",
    badgeClass: "bg-slate-100 text-slate-700 ring-slate-200",
  };
}

function formatDateTime(value) {
  return formatNepalDateTime(
    value,
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
    "Pickup time unavailable",
    "schedule",
  );
}

function formatEventDateTime(value) {
  return formatNepalDateTime(
    value,
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
    "Not available",
    "event",
  );
}

function isToday(value) {
  return isNepalToday(value);
}

function StatusBadge({ status }) {
  const details = statusDetails(status);
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${details.badgeClass}`}>
      {details.label}
    </span>
  );
}

function TaskCard({ task, onMarkCollected, onReportOutcome, updating, compact = false }) {
  const isCollected = task.status === "collected";
  const isFinalized = TERMINAL_TASK_STATUSES.has(task.status);
  const location = task.address?.label || "Saved address unavailable";
  const category = task.category?.name || "Uncategorized waste";
  const resident = task.resident;

  return (
    <article className={`overflow-hidden rounded-2xl border transition-shadow ${isCollected ? "border-emerald-100 bg-emerald-50/40" : "border-slate-200 bg-white hover:shadow-md hover:shadow-slate-200/70"}`}>
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">{category}</p>
            <p className="mt-1 text-base font-bold text-slate-900">{resident?.name || "Resident details unavailable"}</p>
            <p className="mt-1.5 flex items-start gap-2 text-sm font-medium leading-5 text-slate-800">
              <LocationIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span className="min-w-0">{location}</span>
            </p>
          </div>
          <StatusBadge status={task.status} />
        </div>

        <div className={`grid gap-2.5 text-sm text-slate-600 ${compact ? "sm:grid-cols-1" : "sm:grid-cols-2"}`}>
          <div className="flex min-w-0 items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
            <ClockIcon className="h-4 w-4 shrink-0 text-sky-600" />
            <span className="min-w-0 truncate">{formatDateTime(task.preferred_pickup_time)}</span>
          </div>
          {task.estimated_weight_kg != null && (
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
              <WeightIcon className="h-4 w-4 shrink-0 text-violet-600" />
              <span>{task.estimated_weight_kg} kg estimated</span>
            </div>
          )}
        </div>

        {!compact && (
          <div className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Resident contact</p>
              {resident?.phone ? (
                <a href={`tel:${resident.phone}`} className="mt-1 inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-800 hover:underline">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.64a2 2 0 0 1-.45 2.11L8.01 9.74a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.86.29 1.74.5 2.64.62A2 2 0 0 1 22 16.92Z" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Call resident
                </a>
              ) : <p className="mt-1 text-slate-600">Phone not provided</p>}
              {resident?.email && <a href={`mailto:${resident.email}`} className="mt-1 block break-all text-xs text-slate-500 hover:text-emerald-700 hover:underline">{resident.email}</a>}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Request created</p>
              <p className="mt-1 font-medium text-slate-700">{formatEventDateTime(task.created_at)}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Pickup address</p>
              <p className="mt-1 leading-5 text-slate-700">{location}</p>
            </div>
            {task.notes && (
              <div className="sm:col-span-2">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Resident notes</p>
                <p className="mt-1 whitespace-pre-wrap leading-5 text-slate-700">{task.notes}</p>
              </div>
            )}
          </div>
        )}

        {!isFinalized && (
          <div className={`flex flex-col gap-2 ${compact ? "" : "sm:flex-row sm:flex-wrap"}`}>
            <button
              type="button"
              disabled={updating}
              onClick={() => onMarkCollected(task.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-emerald-900/10 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-300 sm:w-auto"
            >
              {updating ? "Updating…" : "Mark collected"}
              {!updating && <CheckIcon className="h-4 w-4" />}
            </button>
            {!compact && (
              <>
                <button type="button" disabled={updating} onClick={() => onReportOutcome(task.id, "customer_unreachable")} className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60">
                  Customer unreachable
                </button>
                <button type="button" disabled={updating} onClick={() => onReportOutcome(task.id, "wrong_order")} className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60">
                  Wrong order
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function MetricCard({ label, value, hint, icon: Icon, iconClassName }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClassName}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">{hint}</p>
    </article>
  );
}

function EmptyState({ message, actionLabel, onAction }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center sm:px-8">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        <TaskIcon className="h-6 w-6" />
      </div>
      <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-slate-500">{message}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-800">
          {actionLabel}<ArrowIcon />
        </button>
      )}
    </div>
  );
}

function LoadingState({ label = "Loading your tasks…" }) {
  return (
    <div className="flex items-center justify-center py-16 text-sm font-medium text-slate-500">
      <svg className="mr-2 h-5 w-5 animate-spin text-emerald-700" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
        <path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {label}
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-rose-100 bg-rose-50 px-5 py-10 text-center sm:px-8">
      <p className="text-sm font-medium text-rose-700">{message}</p>
      <button type="button" onClick={onRetry} className="mt-4 rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-800">Try again</button>
    </div>
  );
}

function ProfilePanel() {
  return (
    <div className="[&>div]:!min-h-0">
      <Profile embedded />
    </div>
  );
}

export default function CollectorPanel() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [actionError, setActionError] = useState("");

  const displayName = user?.fullName || user?.name || user?.username || "Collector";
  const firstName = displayName.split(" ")[0] || "Collector";
  const initial = displayName.charAt(0).toUpperCase() || "C";

  const loadTasks = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setTasks([]);
      setLoadError("Your session has expired. Please sign in again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError("");
    try {
      const response = await axios.get(`${API_BASE_URL}/collections/collector/tasks`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(Array.isArray(response.data?.tasks) ? response.data.tasks : []);
    } catch (error) {
      setTasks([]);
      setLoadError(taskErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial asynchronous synchronization with the collector task API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTasks();
  }, [loadTasks]);

  const { activeTasks, completedTasks, completedToday, nextTask, completionRate } = useMemo(() => {
    const completed = tasks.filter((task) => task.status === "collected");
    const finalized = tasks.filter((task) => TERMINAL_TASK_STATUSES.has(task.status));
    const active = tasks.filter((task) => !TERMINAL_TASK_STATUSES.has(task.status));
    return {
      activeTasks: active,
      completedTasks: finalized,
      completedToday: completed.filter((task) => isToday(task.assignment?.completed_at)),
      nextTask: active[0] || null,
      completionRate: tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0,
    };
  }, [tasks]);

  async function handleMarkCollected(requestId) {
    const token = localStorage.getItem("token");
    if (!token) {
      setActionError("Your session has expired. Please sign in again.");
      return;
    }

    setUpdatingTaskId(requestId);
    setActionError("");
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/collections/collector/tasks/${requestId}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const updatedTask = response.data?.task;
      if (updatedTask) {
        setTasks((currentTasks) => currentTasks.map((task) => (
          task.id === requestId ? updatedTask : task
        )));
      } else {
        await loadTasks();
      }
    } catch (error) {
      setActionError(taskErrorMessage(error, "Unable to update this pickup. Please try again."));
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function handleReportOutcome(requestId, outcome) {
    const token = localStorage.getItem("token");
    if (!token) {
      setActionError("Your session has expired. Please sign in again.");
      return;
    }

    setUpdatingTaskId(requestId);
    setActionError("");
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/collector-tasks/${requestId}/outcome`,
        { outcome },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const updatedTask = response.data?.task;
      if (updatedTask) {
        setTasks((currentTasks) => currentTasks.map((task) => (
          task.id === requestId ? updatedTask : task
        )));
      } else {
        await loadTasks();
      }
    } catch (error) {
      setActionError(taskErrorMessage(error, "Unable to record this task outcome. Please try again."));
    } finally {
      setUpdatingTaskId(null);
    }
  }

  function handleNavigation(key) {
    if (key === "logout") {
      logout();
      navigate("/login");
      return;
    }
    setActiveTab(key);
    setActionError("");
  }

  function renderTaskList(taskList, emptyMessage) {
    if (loading) return <LoadingState />;
    if (loadError) return <ErrorState message={loadError} onRetry={loadTasks} />;
    if (taskList.length === 0) return <EmptyState message={emptyMessage} />;
    return taskList.map((task) => (
      <TaskCard
        key={task.id}
        task={task}
        updating={updatingTaskId === task.id}
        onMarkCollected={handleMarkCollected}
        onReportOutcome={handleReportOutcome}
      />
    ));
  }

  function renderDashboard() {
    if (loading) return <LoadingState label="Loading your collection activity…" />;
    if (loadError) return <ErrorState message={loadError} onRetry={loadTasks} />;

    return (
      <div className="space-y-5 sm:space-y-6">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 px-5 py-6 text-white shadow-lg shadow-emerald-950/15 sm:px-7 sm:py-8">
          <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-300/15 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-teal-300/10 blur-3xl" />
          <div className="relative max-w-xl">
            <p className="text-sm font-semibold text-emerald-200">Good to see you, {firstName}</p>
            <h2 className="mt-2 font-heading text-2xl font-bold leading-tight sm:text-3xl">Your collection work, all in one place.</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-emerald-100/80">Review assigned pickups, stay on schedule, and mark each collection complete when the work is done.</p>
            <button type="button" onClick={() => handleNavigation("tasks")} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-emerald-50">
              View active tasks <ArrowIcon />
            </button>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <MetricCard label="Active" value={activeTasks.length} hint="Pickups awaiting completion" icon={TaskIcon} iconClassName="bg-violet-50 text-violet-700" />
          <MetricCard label="Today" value={completedToday.length} hint="Pickups completed today" icon={CheckIcon} iconClassName="bg-emerald-50 text-emerald-700" />
          <MetricCard label="All assigned" value={tasks.length} hint="Your total pickup history" icon={DashboardIcon} iconClassName="bg-sky-50 text-sky-700" />
          <MetricCard label="Completion" value={`${completionRate}%`} hint="Of assigned pickups completed" icon={CheckIcon} iconClassName="bg-amber-50 text-amber-700" />
        </section>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(260px,0.8fr)]">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-base font-bold text-slate-900">Active pickup queue</p>
                <p className="mt-1 text-sm text-slate-500">Your next assigned collection tasks.</p>
              </div>
              {activeTasks.length > 0 && (
                <button type="button" onClick={() => handleNavigation("tasks")} className="shrink-0 text-sm font-bold text-emerald-700 hover:text-emerald-800">See all</button>
              )}
            </div>
            <div className="space-y-3">
              {activeTasks.length === 0 ? (
                <EmptyState message="No active tasks are assigned to you right now. New assignments will appear here automatically." />
              ) : (
                activeTasks.slice(0, 3).map((task) => (
                  <TaskCard key={task.id} task={task} compact updating={updatingTaskId === task.id} onMarkCollected={handleMarkCollected} />
                ))
              )}
            </div>
          </div>

          <aside className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
              <ClockIcon className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-bold text-emerald-950">Up next</p>
            {nextTask ? (
              <>
                <p className="mt-2 text-base font-bold leading-6 text-emerald-950">{nextTask.category?.name || "Waste pickup"}</p>
                <p className="mt-2 flex items-start gap-2 text-sm leading-5 text-emerald-900/75"><LocationIcon className="mt-0.5 h-4 w-4 shrink-0" />{nextTask.address?.label || "Saved address unavailable"}</p>
                <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-sm font-semibold text-emerald-900">{formatDateTime(nextTask.preferred_pickup_time)}</p>
                <button type="button" onClick={() => handleNavigation("tasks")} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-emerald-950">Open task <ArrowIcon /></button>
              </>
            ) : (
              <p className="mt-2 text-sm leading-6 text-emerald-900/75">You are all caught up. Your next collection assignment will appear here.</p>
            )}
          </aside>
        </section>
      </div>
    );
  }

  return (
    <div className="theme-collector-workspace min-h-[calc(100vh-4rem)] bg-[#f6f9f7] lg:flex">
      <aside className="hidden border-r border-emerald-950/[0.08] bg-white text-[#174e3c] lg:sticky lg:top-16 lg:flex lg:h-[calc(100vh-4rem)] lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="border-b border-emerald-950/[0.08] px-6 py-6">
          <p className="text-xs font-bold tracking-[0.15em] text-[#009b67]">COLLECTOR PANEL</p>
          <button
            type="button"
            onClick={() => handleNavigation("profile")}
            aria-label="Open your profile"
            className="mt-5 flex w-full items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-left transition hover:border-emerald-200 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white">{initial}</div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-800">{displayName}</p>
              <p className="mt-0.5 text-xs text-slate-500">Collector account</p>
            </div>
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Collector navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button key={item.key} type="button" onClick={() => handleNavigation(item.key)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${isActive ? "bg-emerald-50 text-[#008d61] shadow-sm" : "text-slate-600 hover:bg-emerald-50/70 hover:text-[#008d61]"}`}>
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-emerald-950/[0.08] p-3">
          <button type="button" onClick={() => handleNavigation("profile")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-[#008d61]">
            <UserIcon className="h-5 w-5" />
            My profile
          </button>
          <button type="button" onClick={() => handleNavigation("logout")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" /><path d="m16 17 5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur sm:px-6 lg:px-8 lg:py-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="hidden text-xs font-bold uppercase tracking-[0.14em] text-emerald-700 sm:block">Collector workspace</p>
              <h1 className="mt-0.5 truncate font-heading text-2xl font-bold text-slate-900 sm:text-3xl">{TITLES[activeTab]}</h1>
            </div>
            <button
              type="button"
              onClick={() => handleNavigation("profile")}
              aria-label="Open your profile"
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1.5 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:px-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-sm font-bold text-white">{initial}</div>
              <span className="hidden max-w-40 truncate text-sm font-semibold text-slate-700 sm:block">{displayName}</span>
            </button>
          </div>
        </header>

        <nav className="sticky top-16 z-20 border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur lg:hidden" aria-label="Collector navigation">
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto pb-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              return (
                <button key={item.key} type="button" onClick={() => handleNavigation(item.key)} className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-bold transition ${isActive ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
            <button type="button" onClick={() => handleNavigation("logout")} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700 hover:bg-rose-100">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" /><path d="m16 17 5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Sign out
            </button>
          </div>
        </nav>

        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          {actionError && <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs text-white">!</span>{actionError}</div>}

          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "tasks" && <section className="space-y-4">{renderTaskList(activeTasks, "No active pickup tasks are assigned to you yet. Check back after an administrator assigns a collection.")}</section>}
          {activeTab === "completed" && <section className="space-y-4">{renderTaskList(completedTasks, "You have not completed any pickups yet. Completed collections will appear here.")}</section>}
          {activeTab === "profile" && <ProfilePanel />}
        </div>
      </main>
    </div>
  );
}
