import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Search,
  Truck,
  UserPlus,
  Users as UsersIcon,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { formatNepalDateTime } from "../utils/nepalDateTime.js";

const API_BASE_URL = "/api";
const PAGE_SIZE = 10;

const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-700",
  Assigned: "bg-violet-100 text-violet-700",
  "On the Way": "bg-blue-100 text-blue-700",
  Collected: "bg-emerald-100 text-emerald-700",
  "Customer Unreachable": "bg-amber-100 text-amber-800",
  "Wrong Order": "bg-rose-100 text-rose-700",
};

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "requests", label: "All Requests", icon: ClipboardList },
  { key: "assign", label: "Assign Collector", icon: UserPlus },
  { key: "collectors", label: "Collectors", icon: Truck },
  { key: "users", label: "Residents", icon: UsersIcon },
  { key: "reports", label: "Reports", icon: BarChart3 },
];

function authHeaders() {
  return { Authorization: `Bearer ${localStorage.getItem("token")}` };
}

function formatDate(value, includeTime = false, valueType = "event") {
  return formatNepalDateTime(
    value,
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...(includeTime ? { hour: "numeric", minute: "2-digit" } : {}),
    },
    "—",
    valueType,
  );
}

function StatusBadge({ status }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status] || "bg-slate-100 text-slate-600"}`}>{status}</span>;
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Toast({ message }) {
  if (!message) return null;
  return <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl"><CheckCircle2 className="h-4 w-4 text-emerald-400" />{message}</div>;
}

function StatCard({ label, value, accentClass, onClick }) {
  return (
    <button type="button" onClick={onClick} className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${accentClass}`}>{value ?? 0}</p>
      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">View details <ArrowRight className="h-3.5 w-3.5" /></span>
    </button>
  );
}

function EmptyState({ message }) {
  return <div className="px-5 py-12 text-center text-sm text-slate-500">{message}</div>;
}

function PaginationControls({ pagination, onPageChange, label = "records" }) {
  if (!pagination) return null;
  const { page, per_page: perPage, total, total_pages: totalPages } = pagination;
  const firstItem = total ? (page - 1) * perPage + 1 : 0;
  const lastItem = Math.min(page * perPage, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
      <p className="text-sm text-slate-500">Showing {firstItem}–{lastItem} of {total} {label}</p>
      <div className="flex items-center gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft className="h-3.5 w-3.5" />Previous</button>
        <span className="text-xs font-semibold text-slate-500">Page {page} of {totalPages}</span>
        <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Next<ChevronRight className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  );
}

function RequestTable({ requests, onAssign, onView, emptyMessage }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead><tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-[0.1em] text-slate-400"><th className="px-5 py-3">ID</th><th className="px-5 py-3">Resident</th><th className="px-5 py-3">Location</th><th className="px-5 py-3">Waste type</th><th className="px-5 py-3">Pickup time</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Action</th></tr></thead>
        <tbody>
          {requests.map((item) => (
            <tr key={item.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
              <td className="px-5 py-3.5 font-medium text-slate-500">#{item.id}</td>
              <td className="px-5 py-3.5"><p className="font-semibold text-slate-900">{item.customer.name}</p><p className="mt-0.5 text-xs text-slate-500">{item.customer.phone || item.customer.email || "—"}</p></td>
              <td className="max-w-48 truncate px-5 py-3.5 text-slate-600" title={item.address?.label}>{item.address?.label || "Address unavailable"}</td>
              <td className="px-5 py-3.5 text-slate-600">{item.category?.name || "Uncategorized"}</td>
              <td className="px-5 py-3.5 text-slate-600">{formatDate(item.preferred_pickup_time, true, "schedule")}</td>
              <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
              <td className="px-5 py-3.5">{item.status_key === "pending" ? <button type="button" onClick={() => onAssign(item)} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-800">Assign</button> : <button type="button" onClick={() => onView(item)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50">View</button>}</td>
            </tr>
          ))}
          {!requests.length && <tr><td colSpan={7}><EmptyState message={emptyMessage || "No requests found."} /></td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function Bar({ label, count, max, colorClass }) {
  const width = max ? Math.max(2, Math.round((count / max) * 100)) : 0;
  return <div><div className="mb-1.5 flex justify-between gap-3 text-sm"><span className="truncate font-medium text-slate-700">{label}</span><span className="font-semibold text-slate-500">{count}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${colorClass}`} style={{ width: `${width}%` }} /></div></div>;
}

function DashboardView({ stats, requests, onTab, onAssign, onView }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total requests" value={stats.total_requests} accentClass="text-slate-900" onClick={() => onTab("requests")} />
        <StatCard label="Pending" value={stats.pending_requests} accentClass="text-amber-600" onClick={() => onTab("assign")} />
        <StatCard label="Collected today" value={stats.collected_today} accentClass="text-emerald-600" onClick={() => onTab("reports")} />
        <StatCard label="Collectors on route" value={stats.active_collectors} accentClass="text-blue-600" onClick={() => onTab("collectors")} />
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-bold text-slate-900">Recent pickup requests</h2><p className="mt-0.5 text-sm text-slate-500">Latest requests submitted by residents</p></div><button type="button" onClick={() => onTab("requests")} className="text-sm font-bold text-emerald-700 hover:text-emerald-800">View all</button></div>
        <RequestTable requests={requests} onAssign={onAssign} onView={onView} emptyMessage="No pickup requests have been submitted yet." />
      </section>
    </>
  );
}

function RequestsView({ requests, pagination, filters, search, setSearch, statusFilter, setStatusFilter, categoryFilter, setCategoryFilter, onPageChange, onAssign, onView }) {
  const statuses = filters?.statuses || [];
  const categories = filters?.categories || [];
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search resident, location, or ID" className="w-64 rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15" /></label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"><option value="">All statuses</option>{statuses.map((status) => <option key={status.key} value={status.key}>{status.label}</option>)}</select>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"><option value="">All waste types</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
        </div>
        <p className="text-sm text-slate-500">{pagination?.total ?? 0} matching request{pagination?.total === 1 ? "" : "s"}</p>
      </div>
      <RequestTable requests={requests} onAssign={onAssign} onView={onView} emptyMessage="No requests match the selected filters." />
      <PaginationControls pagination={pagination} onPageChange={onPageChange} label="requests" />
    </section>
  );
}

function CollectorOptions({ collectors }) {
  return collectors.map((collector) => <option key={collector.id} value={collector.id}>{collector.name}</option>);
}

function AssignView({ requests, requestPagination, collectors, collectorPagination, onRequestPageChange, onCollectorPageChange, onAssign }) {
  const [choices, setChoices] = useState({});
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-slate-900">Pending pickups</h2><p className="mt-0.5 text-sm text-slate-500">Assign an available collector to each pending request.</p></div>
      {!requests.length ? <EmptyState message="There are no unassigned pickup requests." /> : <div className="divide-y divide-slate-100">{requests.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div><p className="font-bold text-slate-900">{item.customer.name} <span className="font-normal text-slate-400">· #{item.id}</span></p><p className="mt-1 text-sm text-slate-500">{item.address?.label || "Address unavailable"} · {item.category?.name || "Uncategorized"}</p></div><div className="flex items-center gap-2"><select value={choices[item.id] || ""} onChange={(event) => setChoices((previous) => ({ ...previous, [item.id]: event.target.value }))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"><option value="">Choose collector</option><CollectorOptions collectors={collectors} /></select><button type="button" disabled={!choices[item.id]} onClick={() => onAssign(item.id, Number(choices[item.id]))} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40">Assign</button></div></div>)}</div>}
      <PaginationControls pagination={requestPagination} onPageChange={onRequestPageChange} label="pending requests" />
      <div className="border-t border-slate-100 bg-slate-50"><PaginationControls pagination={collectorPagination} onPageChange={onCollectorPageChange} label="available collectors" /></div>
      {!collectors.length && <p className="border-t border-amber-100 bg-amber-50 px-5 py-3 text-sm text-amber-800">No collector is currently available. Complete or reassign an active pickup first.</p>}
    </section>
  );
}

function AccountActions({ account, onManage }) {
  return <div className="mt-4 flex flex-wrap gap-2">{account.is_active ? <button type="button" onClick={() => onManage("suspend", account)} className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100">Suspend</button> : <button type="button" onClick={() => onManage("unsuspend", account)} className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100">Unsuspend</button>}<button type="button" onClick={() => onManage("delete", account)} className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50">Delete</button></div>;
}

function CollectorsView({ collectors, pagination, onPageChange, onManage }) {
  return <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{collectors.map((collector) => <article key={collector.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold text-slate-900">{collector.name}</h2><p className="mt-1 text-sm text-slate-500">{collector.email}</p></div><span className={`mt-1 h-2.5 w-2.5 rounded-full ${collector.status === "On Route" ? "bg-blue-500" : collector.status === "Suspended" ? "bg-rose-500" : "bg-emerald-500"}`} /></div><div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-sm"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Status</p><p className="mt-1 font-bold text-slate-700">{collector.status}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Completed today</p><p className="mt-1 font-bold text-slate-700">{collector.completed_today}</p></div></div><p className="mt-4 text-sm text-slate-500">{collector.active_assignments} active assignment{collector.active_assignments === 1 ? "" : "s"}</p>{!collector.is_active && collector.suspension_reason && <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700"><span className="font-bold">Suspension reason:</span> {collector.suspension_reason}</p>}<AccountActions account={collector} onManage={onManage} /></article>)}{!collectors.length && <div className="sm:col-span-2 xl:col-span-3 rounded-2xl border border-dashed border-slate-300 bg-white"><EmptyState message="No collector accounts were found in the database." /></div>}</div><div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><PaginationControls pagination={pagination} onPageChange={onPageChange} label="collectors" /></div></>;
}

function UsersView({ users, pagination, onPageChange, onManage }) {
  return <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[840px] text-left text-sm"><thead><tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-[0.1em] text-slate-400"><th className="px-5 py-3">Resident</th><th className="px-5 py-3">Contact</th><th className="px-5 py-3">Saved location</th><th className="px-5 py-3">Requests</th><th className="px-5 py-3">Latest request</th><th className="px-5 py-3">Actions</th></tr></thead><tbody>{users.map((resident) => <tr key={resident.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-3.5 font-bold text-slate-900"><p>{resident.name}</p>{!resident.is_active && <><p className="mt-1 text-xs font-bold text-rose-700">Suspended</p>{resident.suspension_reason && <p className="mt-1 max-w-48 text-xs font-normal text-rose-600">{resident.suspension_reason}</p>}</>}</td><td className="px-5 py-3.5 text-slate-600"><p>{resident.email}</p><p className="mt-0.5 text-xs text-slate-400">{resident.phone || "No phone"}</p></td><td className="max-w-64 truncate px-5 py-3.5 text-slate-600" title={resident.location}>{resident.location}</td><td className="px-5 py-3.5 font-semibold text-slate-700">{resident.request_count}</td><td className="px-5 py-3.5 text-slate-600">{formatDate(resident.last_request_at, true)}</td><td className="px-5 py-3.5"><AccountActions account={resident} onManage={onManage} /></td></tr>)}{!users.length && <tr><td colSpan={6}><EmptyState message="No resident accounts were found in the database." /></td></tr>}</tbody></table></div><PaginationControls pagination={pagination} onPageChange={onPageChange} label="residents" /></section>;
}

function ReportsView({ reports }) {
  const byType = reports?.by_type || [];
  const byStatus = reports?.by_status || [];
  const topCollectors = reports?.top_collectors || [];
  const totalRequests = byStatus.reduce((total, item) => total + item.count, 0);
  const statusCounts = Object.fromEntries(byStatus.map((item) => [item.label, item.count]));
  const completed = statusCounts.Collected || 0;
  const inProgress = ["Pending", "Assigned", "On the Way"].reduce((total, label) => total + (statusCounts[label] || 0), 0);
  const needsAttention = (statusCounts["Customer Unreachable"] || 0) + (statusCounts["Wrong Order"] || 0);
  const completionRate = totalRequests ? Math.round((completed / totalRequests) * 100) : 0;
  const maxType = Math.max(1, ...byType.map((item) => item.count));
  const maxStatus = Math.max(1, ...byStatus.map((item) => item.count));
  const maxCollectors = Math.max(1, ...topCollectors.map((item) => item.completed_today));
  const typeColors = ["bg-emerald-500", "bg-teal-500", "bg-lime-500", "bg-cyan-500", "bg-green-600"];
  const statusColors = {
    Pending: "bg-amber-500",
    Assigned: "bg-violet-500",
    "On the Way": "bg-sky-500",
    Collected: "bg-emerald-500",
    "Customer Unreachable": "bg-orange-500",
    "Wrong Order": "bg-rose-500",
  };
  const summaryCards = [
    { label: "Total requests", value: totalRequests, detail: "All collection activity", icon: ClipboardList, iconClass: "bg-emerald-50 text-emerald-700" },
    { label: "In progress", value: inProgress, detail: "Awaiting or on route", icon: Truck, iconClass: "bg-sky-50 text-sky-700" },
    { label: "Collected", value: completed, detail: `${completionRate}% completion rate`, icon: CheckCircle2, iconClass: "bg-lime-50 text-lime-700" },
    { label: "Need attention", value: needsAttention, detail: "Requests needing follow-up", icon: UsersIcon, iconClass: "bg-rose-50 text-rose-700" },
  ];

  function percentage(count, max) {
    return count && max ? Math.max(6, Math.round((count / max) * 100)) : 0;
  }

  return (
    <section className="space-y-5">
      <header className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-white px-5 py-5 shadow-sm sm:px-6">
        <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-emerald-100/70 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><BarChart3 className="h-5 w-5" /></span>
            <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">Performance snapshot</p><h2 className="mt-1 font-heading text-xl font-bold text-slate-900">Collection insights</h2><p className="mt-1 text-sm text-slate-500">A clear view of request demand, collection progress, and today’s field output.</p></div>
          </div>
          <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-100">Live operational data</span>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map(({ label, value, detail, icon: Icon, iconClass }) => (
          <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50">
            <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p></div><span className={`grid h-10 w-10 place-items-center rounded-xl ${iconClass}`}><Icon className="h-5 w-5" /></span></div>
            <p className="mt-3 text-xs font-medium text-slate-500">{detail}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-4"><div><h3 className="font-heading text-lg font-bold text-slate-900">Requests by waste type</h3><p className="mt-1 text-sm text-slate-500">What residents are scheduling for collection.</p></div><span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">{byType.length} categories</span></div>
          {byType.length ? <div className="mt-6 space-y-5">{byType.map((item, index) => <div key={item.label}><div className="mb-2 flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-2"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${typeColors[index % typeColors.length]}`} /><span className="truncate text-sm font-semibold text-slate-700">{item.label}</span></div><span className="text-sm font-bold text-slate-900">{item.count}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${typeColors[index % typeColors.length]}`} style={{ width: `${percentage(item.count, maxType)}%` }} /></div></div>)}</div> : <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">No waste-category activity is available yet.</div>}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-4"><div><h3 className="font-heading text-lg font-bold text-slate-900">Request lifecycle</h3><p className="mt-1 text-sm text-slate-500">The current distribution across collection statuses.</p></div><span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-600">{totalRequests} total</span></div>
          {byStatus.length ? <div className="mt-6 space-y-4">{byStatus.map((item) => <div key={item.label} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3"><div className="flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-2"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusColors[item.label] || "bg-slate-400"}`} /><span className="truncate text-sm font-semibold text-slate-700">{item.label}</span></div><span className="text-sm font-bold text-slate-900">{item.count}</span></div><div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white"><div className={`h-full rounded-full ${statusColors[item.label] || "bg-slate-400"}`} style={{ width: `${percentage(item.count, maxStatus)}%` }} /></div></div>)}</div> : <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">No request-status activity is available yet.</div>}
        </article>
      </div>

      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div><h3 className="font-heading text-lg font-bold text-slate-900">Collector leaderboard</h3><p className="mt-1 text-sm text-slate-500">Completed pickups recorded today.</p></div><span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700"><Truck className="h-3.5 w-3.5" />Today’s output</span></div>
        {topCollectors.length ? <ol className="divide-y divide-slate-100">{topCollectors.map((collector, index) => <li key={collector.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${index === 0 ? "bg-amber-100 text-amber-800" : index === 1 ? "bg-slate-200 text-slate-700" : index === 2 ? "bg-orange-100 text-orange-800" : "bg-emerald-50 text-emerald-700"}`}>{index + 1}</span><div className="flex min-w-0 flex-1 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-sm font-bold text-emerald-700">{collector.name?.charAt(0)?.toUpperCase() || "C"}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><p className="truncate text-sm font-bold text-slate-800">{collector.name}</p><span className="text-sm font-bold text-emerald-700">{collector.completed_today} completed</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-500" style={{ width: `${percentage(collector.completed_today, maxCollectors)}%` }} /></div></div></div></li>)}</ol> : <div className="px-5 py-12 text-center sm:px-6"><span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-500"><Truck className="h-5 w-5" /></span><p className="mt-3 text-sm font-semibold text-slate-700">No completed pickups yet today</p><p className="mt-1 text-sm text-slate-500">Collector performance will appear here as pickups are completed.</p></div>}
      </article>
    </section>
  );
}

function AssignModal({ request, collectors, pagination, onCollectorPageChange, onClose, onConfirm, saving }) {
  const [collectorId, setCollectorId] = useState("");
  return <Modal title={`Assign collector · #${request.id}`} onClose={onClose}><p className="text-sm text-slate-600"><span className="font-semibold text-slate-900">{request.customer.name}</span> · {request.address?.label || "Address unavailable"}</p>{!collectors.length ? <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">No collector is currently available.</p> : <><select value={collectorId} onChange={(event) => setCollectorId(event.target.value)} className="mt-5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-600"><option value="">Choose collector</option><CollectorOptions collectors={collectors} /></select><div className="mt-3 rounded-xl border border-slate-200"><PaginationControls pagination={pagination} onPageChange={onCollectorPageChange} label="available collectors" /></div></>}<div className="mt-6 flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button><button type="button" disabled={!collectorId || saving} onClick={() => onConfirm(request.id, Number(collectorId))} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">{saving ? "Assigning..." : "Confirm assignment"}</button></div></Modal>;
}

function AccountActionModal({ accountAction, onClose, onConfirm, saving }) {
  const [reason, setReason] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [validationError, setValidationError] = useState("");
  const isDelete = accountAction.action === "delete";
  const account = accountAction.account;

  function submit() {
    if (isDelete && confirmation !== "DELETE") {
      setValidationError("Type DELETE exactly to confirm permanent deletion.");
      return;
    }
    if (!isDelete && !reason.trim()) {
      setValidationError("Enter a reason for the suspension.");
      return;
    }
    onConfirm(accountAction.action, account.id, isDelete ? { confirmation } : { reason: reason.trim() });
  }

  return <Modal title={isDelete ? `Delete ${account.name}?` : `Suspend ${account.name}?`} onClose={onClose}><p className={`rounded-xl p-3 text-sm ${isDelete ? "bg-rose-50 text-rose-800" : "bg-amber-50 text-amber-800"}`}>{isDelete ? "This permanently removes this account and its related account data from the database. This cannot be undone." : "The user will not be able to sign in. Their active collection work will be returned to the pending queue."}</p>{isDelete ? <label className="mt-5 block text-sm font-semibold text-slate-700">Type <span className="font-bold text-rose-700">DELETE</span> to confirm<input value={confirmation} onChange={(event) => { setConfirmation(event.target.value); setValidationError(""); }} autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15" /></label> : <label className="mt-5 block text-sm font-semibold text-slate-700">Suspension reason<textarea value={reason} onChange={(event) => { setReason(event.target.value); setValidationError(""); }} maxLength={1000} rows={4} placeholder="Explain why this account is being suspended" className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-600/15" /></label>}{validationError && <p className="mt-3 text-sm font-medium text-rose-700">{validationError}</p>}<div className="mt-6 flex justify-end gap-2"><button type="button" onClick={onClose} disabled={saving} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40">Cancel</button><button type="button" onClick={submit} disabled={saving} className={`rounded-lg px-4 py-2 text-sm font-bold text-white disabled:opacity-40 ${isDelete ? "bg-rose-700 hover:bg-rose-800" : "bg-amber-600 hover:bg-amber-700"}`}>{saving ? "Saving..." : isDelete ? "Delete permanently" : "Suspend user"}</button></div></Modal>;
}

function RequestDetailModal({ request, onClose, onComplete, saving }) {
  const canComplete = request.status_key === "assigned" || request.status_key === "on_the_way";
  return <Modal title={`Pickup request · #${request.id}`} onClose={onClose}><dl className="space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Resident</dt><dd className="text-right font-semibold text-slate-900">{request.customer.name}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Contact</dt><dd className="text-right text-slate-700">{request.customer.phone || request.customer.email || "—"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Pickup address</dt><dd className="max-w-[65%] text-right text-slate-700">{request.address?.label || "Address unavailable"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Waste type</dt><dd className="text-right text-slate-700">{request.category?.name || "Uncategorized"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Estimated weight</dt><dd className="text-right text-slate-700">{request.estimated_weight_kg ? `${request.estimated_weight_kg} kg` : "—"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Scheduled pickup</dt><dd className="text-right text-slate-700">{formatDate(request.preferred_pickup_time, true, "schedule")}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Collector</dt><dd className="text-right text-slate-700">{request.collector?.name || "Not assigned"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Status</dt><dd><StatusBadge status={request.status} /></dd></div>{request.notes && <div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs font-bold uppercase tracking-wide text-slate-400">Resident notes</dt><dd className="mt-1 text-slate-700">{request.notes}</dd></div>}</dl><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Close</button>{canComplete && <button type="button" disabled={saving} onClick={() => onComplete(request.id)} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">{saving ? "Updating..." : "Mark collected"}</button>}</div></Modal>;
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [sectionLoading, setSectionLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [toast, setToast] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [requestPage, setRequestPage] = useState(1);
  const [assignPage, setAssignPage] = useState(1);
  const [collectorPage, setCollectorPage] = useState(1);
  const [availableCollectorPage, setAvailableCollectorPage] = useState(1);
  const [residentPage, setResidentPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [requestData, setRequestData] = useState({ items: [], pagination: null });
  const [assignmentData, setAssignmentData] = useState({ items: [], pagination: null });
  const [collectorData, setCollectorData] = useState({ items: [], pagination: null });
  const [availableCollectorData, setAvailableCollectorData] = useState({ items: [], pagination: null });
  const [residentData, setResidentData] = useState({ items: [], pagination: null });
  const [assignTarget, setAssignTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [accountAction, setAccountAction] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(`${API_BASE_URL}/collections/admin/dashboard`, { headers: authHeaders() });
      setDashboard(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to load the admin dashboard. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPagedData = useCallback(async (endpoint, params, setData, signal) => {
    setSectionLoading(true);
    setError("");
    try {
      const response = await axios.get(`${API_BASE_URL}${endpoint}`, { headers: authHeaders(), params, signal });
      setData(response.data);
    } catch (requestError) {
      if (requestError.code !== "ERR_CANCELED") setError(requestError.response?.data?.error || "Unable to load this section. Please try again.");
    } finally {
      setSectionLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(loadDashboard); }, [loadDashboard]);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (tab !== "requests") return undefined;
    const controller = new AbortController();
    void Promise.resolve().then(() => loadPagedData("/collections/admin/requests", { page: requestPage, per_page: PAGE_SIZE, search: search || undefined, status: statusFilter || undefined, category_id: categoryFilter || undefined }, setRequestData, controller.signal));
    return () => controller.abort();
  }, [tab, requestPage, search, statusFilter, categoryFilter, refreshVersion, loadPagedData]);

  useEffect(() => {
    if (tab !== "assign") return undefined;
    const controller = new AbortController();
    void Promise.resolve().then(() => loadPagedData("/collections/admin/requests", { page: assignPage, per_page: PAGE_SIZE, status: "pending" }, setAssignmentData, controller.signal));
    return () => controller.abort();
  }, [tab, assignPage, refreshVersion, loadPagedData]);

  useEffect(() => {
    if (tab !== "collectors") return undefined;
    const controller = new AbortController();
    void Promise.resolve().then(() => loadPagedData("/collections/admin/collectors", { page: collectorPage, per_page: PAGE_SIZE }, setCollectorData, controller.signal));
    return () => controller.abort();
  }, [tab, collectorPage, refreshVersion, loadPagedData]);

  useEffect(() => {
    if (tab !== "assign" && !assignTarget) return undefined;
    const controller = new AbortController();
    void Promise.resolve().then(() => loadPagedData("/collections/admin/collectors", { page: availableCollectorPage, per_page: PAGE_SIZE, available: true }, setAvailableCollectorData, controller.signal));
    return () => controller.abort();
  }, [tab, assignTarget, availableCollectorPage, refreshVersion, loadPagedData]);

  useEffect(() => {
    if (tab !== "users") return undefined;
    const controller = new AbortController();
    void Promise.resolve().then(() => loadPagedData("/collections/admin/residents", { page: residentPage, per_page: PAGE_SIZE }, setResidentData, controller.signal));
    return () => controller.abort();
  }, [tab, residentPage, refreshVersion, loadPagedData]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  async function assignCollector(requestId, collectorId) {
    setSaving(true);
    setActionError("");
    try {
      const response = await axios.patch(`${API_BASE_URL}/collections/admin/requests/${requestId}/assign`, { collector_id: collectorId }, { headers: authHeaders() });
      await loadDashboard();
      setRefreshVersion((version) => version + 1);
      setAssignTarget(null);
      setToast(response.data.message || "Collector assigned successfully.");
    } catch (requestError) {
      setActionError(requestError.response?.data?.error || "Unable to assign the collector.");
    } finally {
      setSaving(false);
    }
  }

  async function completeRequest(requestId) {
    setSaving(true);
    setActionError("");
    try {
      const response = await axios.patch(`${API_BASE_URL}/collections/admin/requests/${requestId}/status`, { status: "collected" }, { headers: authHeaders() });
      await loadDashboard();
      setRefreshVersion((version) => version + 1);
      setViewTarget(null);
      setToast(response.data.message || "Request marked as collected.");
    } catch (requestError) {
      setActionError(requestError.response?.data?.error || "Unable to update the request.");
    } finally {
      setSaving(false);
    }
  }

  async function manageAccount(action, userId, payload = {}) {
    setSaving(true);
    setActionError("");
    try {
      let response;
      if (action === "delete") {
        response = await axios.delete(`${API_BASE_URL}/collections/admin/users/${userId}`, { headers: authHeaders(), data: payload });
      } else if (action === "unsuspend") {
        response = await axios.patch(`${API_BASE_URL}/collections/admin/users/${userId}/unsuspension`, {}, { headers: authHeaders() });
      } else {
        response = await axios.patch(`${API_BASE_URL}/collections/admin/users/${userId}/suspension`, payload, { headers: authHeaders() });
      }
      await loadDashboard();
      setRefreshVersion((version) => version + 1);
      setAccountAction(null);
      const fallbackMessages = {
        delete: "User deleted permanently.",
        suspend: "User suspended successfully.",
        unsuspend: "User unsuspended successfully.",
      };
      setToast(response.data.message || fallbackMessages[action]);
    } catch (requestError) {
      setActionError(requestError.response?.data?.error || "Unable to update this user.");
    } finally {
      setSaving(false);
    }
  }

  function openAccountAction(action, account) {
    setActionError("");
    if (action === "unsuspend") {
      void manageAccount(action, account.id);
      return;
    }
    setAccountAction({ action, account });
  }

  function changeTab(nextTab) {
    setTab(nextTab);
    setActionError("");
  }

  function openAssign(request) {
    setAvailableCollectorPage(1);
    setAssignTarget(request);
  }

  function handleRequestSearch(value) {
    setSearchInput(value);
    setRequestPage(1);
  }

  function handleStatusFilter(value) {
    setStatusFilter(value);
    setRequestPage(1);
  }

  function handleCategoryFilter(value) {
    setCategoryFilter(value);
    setRequestPage(1);
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const adminName = user?.fullName || user?.name || user?.username || "Admin";
  const pageTitle = NAV_ITEMS.find((item) => item.key === tab)?.label || "Dashboard";

  if (loading && !dashboard) return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm font-medium text-slate-500">Loading administrator dashboard…</div>;
  if (!dashboard) return <div className="grid min-h-screen place-items-center bg-slate-50 p-5"><div className="max-w-md rounded-2xl border border-rose-100 bg-white p-8 text-center shadow-sm"><h1 className="text-xl font-bold text-slate-900">Dashboard unavailable</h1><p className="mt-2 text-sm text-slate-600">{error}</p><button type="button" onClick={loadDashboard} className="mt-5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white">Try again</button></div></div>;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-emerald-950/[0.08] bg-white text-[#174e3c] md:flex">
        <div className="border-b border-emerald-950/[0.08] px-6 py-6">
          <p className="font-body text-xs font-bold tracking-[0.15em] text-[#009b67]">ADMIN PANEL</p>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return <button key={item.key} type="button" onClick={() => changeTab(item.key)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-body text-sm font-medium transition ${active ? "bg-emerald-50 text-[#008d61] shadow-sm" : "text-slate-600 hover:bg-emerald-50/70 hover:text-[#008d61]"}`}><Icon className="h-4 w-4" />{item.label}</button>;
          })}
        </nav>
        <div className="border-t border-emerald-950/[0.08] p-3">
          <button type="button" onClick={() => navigate("/profile")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-body text-sm text-slate-600 transition hover:bg-emerald-50 hover:text-[#008d61]"><UsersIcon className="h-4 w-4" />My profile</button>
          <button type="button" onClick={() => setConfirmLogout(true)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-body text-sm text-rose-600 transition hover:bg-rose-50"><LogOut className="h-4 w-4" />Logout</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-y-auto p-5 sm:p-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-medium text-emerald-700">Operations overview</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{pageTitle}</h1></div><div className="flex items-center gap-3"><button type="button" onClick={() => { void loadDashboard(); setRefreshVersion((version) => version + 1); }} disabled={loading} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-60">{loading ? "Refreshing…" : "Refresh"}</button><div className="flex items-center gap-2"><div className="grid h-9 w-9 place-items-center rounded-full bg-emerald-700 text-sm font-bold text-white">{adminName[0].toUpperCase()}</div><span className="hidden text-sm font-semibold text-slate-700 sm:block">{adminName}</span></div></div></div>
        {error && <div className="mb-5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
        {actionError && <div className="mb-5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{actionError}</div>}
        {sectionLoading && <p className="mb-3 text-sm font-medium text-slate-500">Loading page…</p>}
        {tab === "dashboard" && <DashboardView stats={dashboard.stats} requests={dashboard.requests || []} onTab={changeTab} onAssign={openAssign} onView={setViewTarget} />}
        {tab === "requests" && <RequestsView requests={requestData.items} pagination={requestData.pagination} filters={dashboard.filters} search={searchInput} setSearch={handleRequestSearch} statusFilter={statusFilter} setStatusFilter={handleStatusFilter} categoryFilter={categoryFilter} setCategoryFilter={handleCategoryFilter} onPageChange={setRequestPage} onAssign={openAssign} onView={setViewTarget} />}
        {tab === "assign" && <AssignView requests={assignmentData.items} requestPagination={assignmentData.pagination} collectors={availableCollectorData.items} collectorPagination={availableCollectorData.pagination} onRequestPageChange={setAssignPage} onCollectorPageChange={setAvailableCollectorPage} onAssign={assignCollector} />}
        {tab === "collectors" && <CollectorsView collectors={collectorData.items} pagination={collectorData.pagination} onPageChange={setCollectorPage} onManage={openAccountAction} />}
        {tab === "users" && <UsersView users={residentData.items} pagination={residentData.pagination} onPageChange={setResidentPage} onManage={openAccountAction} />}
        {tab === "reports" && <ReportsView reports={dashboard.reports} />}
      </main>
      {assignTarget && <AssignModal request={assignTarget} collectors={availableCollectorData.items} pagination={availableCollectorData.pagination} onCollectorPageChange={setAvailableCollectorPage} onClose={() => setAssignTarget(null)} onConfirm={assignCollector} saving={saving} />}
      {accountAction && <AccountActionModal accountAction={accountAction} onClose={() => setAccountAction(null)} onConfirm={manageAccount} saving={saving} />}
      {viewTarget && <RequestDetailModal request={viewTarget} onClose={() => setViewTarget(null)} onComplete={completeRequest} saving={saving} />}
      {confirmLogout && <Modal title="Log out of Admin Panel?" onClose={() => setConfirmLogout(false)}><p className="text-sm text-slate-600">You will need to sign in again to access the dashboard.</p><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setConfirmLogout(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button><button type="button" onClick={handleLogout} className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-bold text-white">Log out</button></div></Modal>}
      <Toast message={toast} />
    </div>
  );
}
