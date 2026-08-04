import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  MapPin,
  PackageOpen,
  RefreshCw,
  Scale,
  Truck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { formatNepalDateTime } from "../utils/nepalDateTime.js";

const API_BASE_URL = "/api";

const STATUS_DETAILS = {
  pending: {
    label: "Awaiting assignment",
    className: "bg-amber-50 text-amber-700 ring-amber-100",
  },
  assigned: {
    label: "Collector assigned",
    className: "bg-sky-50 text-sky-700 ring-sky-100",
  },
  on_the_way: {
    label: "On the way",
    className: "bg-violet-50 text-violet-700 ring-violet-100",
  },
  collected: {
    label: "Collected",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  customer_unreachable: {
    label: "Unavailable",
    className: "bg-amber-50 text-amber-800 ring-amber-100",
  },
  wrong_order: {
    label: "Needs attention",
    className: "bg-rose-50 text-rose-700 ring-rose-100",
  },
};

function getStatusDetails(status) {
  return STATUS_DETAILS[status] || {
    label: "Pending",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  };
}

function formatSchedule(value, fallback = "Schedule pending") {
  return formatNepalDateTime(
    value,
    { dateStyle: "medium", timeStyle: "short" },
    fallback,
    "schedule",
  );
}

function MetricCard({ label, value, detail, icon: Icon, iconClassName }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.13em] text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          <p className="mt-2 text-xs font-medium text-slate-500">{detail}</p>
        </div>
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${iconClassName}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </article>
  );
}

function StatusBadge({ status }) {
  const details = getStatusDetails(status);
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${details.className}`}>{details.label}</span>;
}

function RequestRow({ request }) {
  const status = getStatusDetails(request.status);

  return (
    <article className="flex flex-col gap-3 border-b border-slate-100 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
          <PackageOpen className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="font-semibold text-slate-800">{request.category?.name || "Waste pickup"}</p>
            <span className="text-xs font-medium text-slate-400">#{request.id}</span>
          </div>
          <p className="mt-1 truncate text-sm text-slate-500">{request.address?.label || "Saved pickup address"}</p>
          <p className="mt-1 text-xs text-slate-400">{formatSchedule(request.preferred_pickup_time)}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
        <StatusBadge status={request.status} />
        <Link to="/track-request" className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 transition hover:text-emerald-900">
          Track <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

function LoadingDashboard() {
  return (
    <div className="space-y-7">
      <div className="h-32 animate-pulse rounded-3xl bg-emerald-100/70" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => <div key={index} className="h-36 animate-pulse rounded-2xl bg-slate-200/70" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200/70 lg:col-span-2" />
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200/70 lg:col-span-3" />
      </div>
    </div>
  );
}

export default function ResidentDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const displayName = user?.fullName || user?.name || user?.username || "there";
  const firstName = displayName.split(" ")[0] || "there";

  const loadDashboard = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please sign in to view your dashboard.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await axios.get(`${API_BASE_URL}/collections/resident/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDashboard(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "We could not load your collection summary. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <main className="min-h-[calc(100vh-4rem)] bg-[#f6f9f7] px-4 py-7 sm:px-6 lg:px-8 lg:py-9"><div className="mx-auto max-w-7xl"><LoadingDashboard /></div></main>;
  }

  if (error) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#f6f9f7] px-4 py-12 sm:px-6">
        <section className="mx-auto max-w-xl rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600"><ClipboardList className="h-6 w-6" /></span>
          <h1 className="mt-5 font-heading text-2xl font-bold text-slate-900">Dashboard unavailable</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{error}</p>
          <button type="button" onClick={() => void loadDashboard()} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800">
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
        </section>
      </main>
    );
  }

  const stats = dashboard?.stats || {};
  const requests = dashboard?.requests || [];
  const nextPickup = dashboard?.next_pickup;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f6f9f7] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-white px-5 py-6 shadow-sm sm:px-7 sm:py-7">
          <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-emerald-100/70 blur-2xl" />
          <div className="pointer-events-none absolute bottom-0 right-20 h-20 w-20 rounded-full border-[18px] border-lime-100/70" />
          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Resident dashboard</p>
              <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#174e3c] sm:text-4xl">Hello, {firstName}.</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Keep your collection requests, pickup progress, and recycling activity in one place.</p>
            </div>
            <Link to="/request-pickup" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-emerald-900/10 transition hover:bg-emerald-800">
              <span className="text-lg leading-none">+</span> New pickup request
            </Link>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Collection summary">
          <MetricCard label="Total orders" value={stats.total_orders ?? 0} detail="All pickup requests" icon={ClipboardList} iconClassName="bg-emerald-50 text-emerald-700" />
          <MetricCard label="Active pickups" value={stats.active_orders ?? 0} detail="Awaiting or in progress" icon={Clock3} iconClassName="bg-sky-50 text-sky-700" />
          <MetricCard label="Collected" value={stats.completed_orders ?? 0} detail="Completed collections" icon={CheckCircle2} iconClassName="bg-lime-50 text-lime-700" />
          <MetricCard label="Planned weight" value={`${stats.estimated_weight_kg ?? 0} kg`} detail="Across your requests" icon={Scale} iconClassName="bg-violet-50 text-violet-700" />
        </section>

        <section className="grid gap-6 lg:grid-cols-5">
          <article className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm lg:col-span-2">
            <div className="border-b border-emerald-100 bg-emerald-50/60 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm"><Truck className="h-4.5 w-4.5" /></span>
                <div><p className="font-heading text-lg font-bold text-[#174e3c]">Next pickup</p><p className="text-xs text-slate-500">Your nearest active collection</p></div>
              </div>
            </div>
            {nextPickup ? (
              <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="text-xs font-bold uppercase tracking-[0.13em] text-emerald-700">Request #{nextPickup.id}</p><h2 className="mt-1 text-xl font-bold text-slate-900">{nextPickup.category?.name || "Waste pickup"}</h2></div>
                  <StatusBadge status={nextPickup.status} />
                </div>
                <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                  <p className="flex gap-3 text-slate-700"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" /><span><strong className="block text-slate-800">Pickup schedule</strong><span className="text-slate-500">{formatSchedule(nextPickup.preferred_pickup_time)}</span></span></p>
                  <p className="flex gap-3 text-slate-700"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" /><span><strong className="block text-slate-800">Pickup address</strong><span className="line-clamp-2 text-slate-500">{nextPickup.address?.label || "Saved pickup address"}</span></span></p>
                </div>
                {nextPickup.assignment?.collector?.name && <p className="mt-4 text-sm text-slate-600">Assigned to <span className="font-bold text-slate-800">{nextPickup.assignment.collector.name}</span></p>}
                <Link to="/track-request" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition hover:text-emerald-900">Open tracking <ArrowUpRight className="h-4 w-4" /></Link>
              </div>
            ) : (
              <div className="p-7 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><CalendarDays className="h-6 w-6" /></span><h2 className="mt-4 text-lg font-bold text-slate-800">No pickup scheduled</h2><p className="mt-2 text-sm leading-6 text-slate-500">Schedule a collection when your recycling is ready.</p><Link to="/request-pickup" className="mt-5 inline-flex text-sm font-bold text-emerald-700 hover:text-emerald-900">Request a pickup <ArrowUpRight className="ml-1 h-4 w-4" /></Link></div>
            )}
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-3">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
              <div><h2 className="font-heading text-lg font-bold text-slate-900">Recent requests</h2><p className="mt-0.5 text-xs text-slate-500">Your latest collection activity</p></div>
              <Link to="/track-request" className="text-sm font-bold text-emerald-700 transition hover:text-emerald-900">Track request</Link>
            </div>
            <div className="px-5">
              {requests.length ? requests.map((request) => <RequestRow key={request.id} request={request} />) : <div className="py-12 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500"><PackageOpen className="h-6 w-6" /></span><h3 className="mt-4 font-bold text-slate-800">No orders yet</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Start with your first pickup request and we’ll keep its progress here.</p><Link to="/request-pickup" className="mt-5 inline-flex rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800">Request pickup</Link></div>}
            </div>
          </article>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm"><CheckCircle2 className="h-5 w-5" /></span><div><h2 className="font-bold text-[#174e3c]">Ready for another collection?</h2><p className="mt-1 text-sm text-slate-600">Make sure your saved address is up to date before scheduling a pickup.</p></div></div>
          <Link to="/profile" className="shrink-0 text-sm font-bold text-emerald-700 transition hover:text-emerald-900">Manage profile <ArrowUpRight className="ml-1 inline h-4 w-4" /></Link>
        </section>
      </div>
    </main>
  );
}
