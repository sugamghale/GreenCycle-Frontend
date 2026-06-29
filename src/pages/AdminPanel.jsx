import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  UserPlus,
  Truck,
  Users as UsersIcon,
  BarChart3,
  Settings as SettingsIcon,
  LogOut,
  Plus,
  X,
  Search,
  ArrowRight,
  CheckCircle2,
  Power,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useRequests } from "../context/RequestsContext.jsx";

const WASTE_TYPES = [
  "Plastic",
  "Organic",
  "Metal",
  "Electronic",
  "Glass",
  "Paper",
];
const LOCATIONS = [
  "Baneshwor",
  "New Baneshwor",
  "Kapan",
  "Lazimpat",
  "Thamel",
  "Patan",
  "Boudha",
  "Maharajgunj",
  "Sinamangal",
];

const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-700",
  "On the Way": "bg-blue-100 text-blue-700",
  Collected: "bg-emerald-100 text-emerald-700",
  Assigned: "bg-purple-100 text-purple-700",
};

// Collectors directory — in a full backend this would come from a Users table.
// Kept local to Admin since RequestsContext only models requests.
const INITIAL_COLLECTORS = [
  { id: 1, name: "Rajan Bhandari", status: "Available", completedToday: 0 },
  { id: 2, name: "Dipesh Karki", status: "Available", completedToday: 4 },
  { id: 3, name: "Anita Magar", status: "Available", completedToday: 3 },
  { id: 4, name: "Suman Tamang", status: "On Route", completedToday: 2 },
  { id: 5, name: "Pemba Sherpa", status: "On Route", completedToday: 5 },
  { id: 6, name: "Nabin Thapa", status: "Available", completedToday: 1 },
];

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[status] || "bg-gray-100 text-gray-600"}`}
    >
      {status}
    </span>
  );
}

function StatCard({ label, value, valueClass, onViewAll }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <p className="text-xs font-medium tracking-wide text-gray-500 uppercase">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-semibold ${valueClass}`}>{value}</p>
      <button
        onClick={onViewAll}
        className="mt-2 text-sm text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
      >
        View all <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4">
      <div
        className={`bg-white rounded-xl shadow-xl w-full ${wide ? "max-w-lg" : "max-w-md"} max-h-full overflow-y-auto`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
      {message}
    </div>
  );
}

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "requests", label: "All Requests", icon: ClipboardList },
  { key: "assign", label: "Assign Collector", icon: UserPlus },
  { key: "collectors", label: "Collectors", icon: Truck },
  { key: "users", label: "Users", icon: UsersIcon },
];
const SYSTEM_ITEMS = [
  { key: "reports", label: "Reports", icon: BarChart3 },
  { key: "settings", label: "Settings", icon: SettingsIcon },
];

export default function AdminPanel() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { requests, assignCollector, updateStatus, addRequest } = useRequests();
  const [collectors, setCollectors] = useState(INITIAL_COLLECTORS);
  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState("");

  const [showNewRequest, setShowNewRequest] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const [settings, setSettings] = useState({
    defaultCity: "Kathmandu",
    autoAssign: false,
    emailAlerts: true,
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => {
    const pending = requests.filter((r) => r.status === "Pending").length;
    const collectedToday = requests.filter(
      (r) => r.status === "Collected",
    ).length;
    return {
      total: requests.length,
      pending,
      collectedToday,
      activeCollectors: collectors.filter((c) => c.status !== "Off Duty")
        .length,
    };
  }, [requests, collectors]);

  function setCollectorStatus(name, status, bumpCompleted) {
    setCollectors((prev) =>
      prev.map((c) =>
        c.name === name
          ? {
              ...c,
              status,
              completedToday: bumpCompleted
                ? c.completedToday + 1
                : c.completedToday,
            }
          : c,
      ),
    );
  }

  function handleAssign(requestId, collectorName) {
    assignCollector(requestId, collectorName);
    setCollectorStatus(collectorName, "On Route", false);
    setToast(`${collectorName} assigned to #${requestId}`);
    setAssignTarget(null);
  }

  function handleMarkCollected(request) {
    updateStatus(request.id, "Collected");
    if (request.collector)
      setCollectorStatus(request.collector, "Available", true);
    setToast(`#${request.id} marked as collected`);
    setViewTarget(null);
  }

  function handleAddRequest(form) {
    const id = addRequest({
      fullName: form.name,
      phone: "",
      address: form.location,
      wasteType: form.type,
      weight: "",
      timeSlot: "",
      notes: "",
    });
    setToast(`Request #${id} created`);
    setShowNewRequest(false);
  }

  function toggleCollectorDuty(collector) {
    if (collector.status === "On Route") {
      setToast(`${collector.name} is on a route — wait until they finish`);
      return;
    }
    const next = collector.status === "Off Duty" ? "Available" : "Off Duty";
    setCollectorStatus(collector.name, next, false);
  }

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "All" || r.status === statusFilter;
      const matchesType = typeFilter === "All" || r.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [requests, search, statusFilter, typeFilter]);

  const unassigned = useMemo(
    () => requests.filter((r) => r.status === "Pending"),
    [requests],
  );
  const availableCollectors = useMemo(
    () => collectors.filter((c) => c.status === "Available"),
    [collectors],
  );

  const usersDerived = useMemo(() => {
    const map = new Map();
    requests.forEach((r) => {
      if (!map.has(r.name))
        map.set(r.name, {
          name: r.name,
          location: r.location,
          requestCount: 0,
          lastDate: r.date,
        });
      map.get(r.name).requestCount += 1;
    });
    return Array.from(map.values());
  }, [requests]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 text-gray-900 text-sm">
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-60 shrink-0 bg-emerald-950 text-emerald-100 flex flex-col overflow-y-auto">
          <div className="px-5 pt-6 pb-4">
            <p className="text-xs tracking-wider text-emerald-400 font-medium">
              ADMIN PANEL
            </p>
            <p className="text-white font-semibold mt-0.5">GreenCycle HQ</p>
          </div>
          <nav className="px-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-emerald-700 text-white font-medium"
                      : "text-emerald-100 hover:bg-emerald-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <p className="px-5 pt-6 pb-2 text-xs tracking-wider text-emerald-500 font-medium">
            SYSTEM
          </p>
          <nav className="px-3 space-y-1">
            {SYSTEM_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-emerald-700 text-white font-medium"
                      : "text-emerald-100 hover:bg-emerald-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={() => navigate("/profile")}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-emerald-100 hover:bg-emerald-900"
            >
              <UsersIcon className="w-4 h-4" />
              My Profile
            </button>
            <button
              onClick={() => setConfirmLogout(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-orange-300 hover:bg-emerald-900"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-7">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">
              {NAV_ITEMS.concat(SYSTEM_ITEMS).find((i) => i.key === tab)
                ?.label || "Dashboard"}
            </h1>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center text-sm font-medium">
                {/* 🚀 Safe fallback matching whatever name key your backend provides */}
                {(user?.fullName ||
                  user?.name ||
                  user?.username ||
                  "A")[0].toUpperCase()}
              </div>
              <span className="text-gray-700">
                {user?.fullName || user?.name || user?.username || "Admin User"}
              </span>
            </div>
          </div>

          {tab === "dashboard" && (
            <DashboardView
              stats={stats}
              requests={requests}
              setTab={setTab}
              setShowNewRequest={setShowNewRequest}
              setAssignTarget={setAssignTarget}
              setViewTarget={setViewTarget}
            />
          )}

          {tab === "requests" && (
            <AllRequestsView
              requests={filteredRequests}
              total={requests.length}
              search={search}
              setSearch={setSearch}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              typeFilter={typeFilter}
              setTypeFilter={setTypeFilter}
              setShowNewRequest={setShowNewRequest}
              setAssignTarget={setAssignTarget}
              setViewTarget={setViewTarget}
            />
          )}

          {tab === "assign" && (
            <AssignCollectorView
              unassigned={unassigned}
              availableCollectors={availableCollectors}
              onAssign={handleAssign}
            />
          )}

          {tab === "collectors" && (
            <CollectorsView
              collectors={collectors}
              onToggle={toggleCollectorDuty}
            />
          )}

          {tab === "users" && <UsersView users={usersDerived} />}

          {tab === "reports" && (
            <ReportsView requests={requests} collectors={collectors} />
          )}

          {tab === "settings" && (
            <SettingsView
              settings={settings}
              setSettings={setSettings}
              onSave={() => {
                setSettingsSaved(true);
                setToast("Settings saved");
                setTimeout(() => setSettingsSaved(false), 2000);
              }}
              saved={settingsSaved}
            />
          )}
        </main>
      </div>

      {showNewRequest && (
        <NewRequestModal
          onClose={() => setShowNewRequest(false)}
          onSubmit={handleAddRequest}
        />
      )}

      {assignTarget && (
        <AssignModal
          request={assignTarget}
          collectors={availableCollectors}
          onClose={() => setAssignTarget(null)}
          onConfirm={(name) => handleAssign(assignTarget.id, name)}
        />
      )}

      {viewTarget && (
        <ViewModal
          request={viewTarget}
          onClose={() => setViewTarget(null)}
          onMarkCollected={() => handleMarkCollected(viewTarget)}
        />
      )}

      {confirmLogout && (
        <Modal
          title="Log out of Admin Panel?"
          onClose={() => setConfirmLogout(false)}
        >
          <p className="text-gray-600">
            You'll need to sign in again to access the dashboard.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button
              onClick={() => setConfirmLogout(false)}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-medium hover:bg-orange-700"
            >
              Log out
            </button>
          </div>
        </Modal>
      )}

      <Toast message={toast} />
    </div>
  );
}

/* --------------------------------- views --------------------------------- */

function RequestRow({ r, onAssign, onView }) {
  return (
    <tr className="border-b border-gray-100 last:border-0">
      <td className="py-3 px-4 text-gray-500">#{r.id}</td>
      <td className="py-3 px-4 font-medium text-gray-900">{r.name}</td>
      <td className="py-3 px-4 text-gray-600">{r.location}</td>
      <td className="py-3 px-4 text-gray-600">{r.type}</td>
      <td className="py-3 px-4 text-gray-600">{r.date}</td>
      <td className="py-3 px-4">
        <StatusBadge status={r.status} />
      </td>
      <td className="py-3 px-4">
        {r.status === "Pending" ? (
          <button
            onClick={() => onAssign(r)}
            className="px-3 py-1.5 rounded-md bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800"
          >
            Assign
          </button>
        ) : (
          <button
            onClick={() => onView(r)}
            className="px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 text-xs font-medium hover:bg-gray-50"
          >
            View
          </button>
        )}
      </td>
    </tr>
  );
}

function RequestsTable({ requests, onAssign, onView, emptyLabel }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="text-xs uppercase tracking-wide text-gray-400 border-b border-gray-200">
            <th className="py-3 px-4 font-medium">ID</th>
            <th className="py-3 px-4 font-medium">Name</th>
            <th className="py-3 px-4 font-medium">Location</th>
            <th className="py-3 px-4 font-medium">Type</th>
            <th className="py-3 px-4 font-medium">Date</th>
            <th className="py-3 px-4 font-medium">Status</th>
            <th className="py-3 px-4 font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => (
            <RequestRow key={r.id} r={r} onAssign={onAssign} onView={onView} />
          ))}
          {requests.length === 0 && (
            <tr>
              <td colSpan={7} className="py-10 text-center text-gray-400">
                {emptyLabel || "No requests found"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function DashboardView({
  stats,
  requests,
  setTab,
  setShowNewRequest,
  setAssignTarget,
  setViewTarget,
}) {
  const recent = requests.slice(0, 5);
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Requests"
          value={stats.total}
          valueClass="text-gray-900"
          onViewAll={() => setTab("requests")}
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          valueClass="text-amber-600"
          onViewAll={() => setTab("requests")}
        />
        <StatCard
          label="Collected Today"
          value={stats.collectedToday}
          valueClass="text-emerald-600"
          onViewAll={() => setTab("requests")}
        />
        <StatCard
          label="Active Collectors"
          value={stats.activeCollectors}
          valueClass="text-gray-900"
          onViewAll={() => setTab("collectors")}
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Recent Requests</h2>
          <button
            onClick={() => setShowNewRequest(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800"
          >
            <Plus className="w-3.5 h-3.5" /> New Request
          </button>
        </div>
        <RequestsTable
          requests={recent}
          onAssign={setAssignTarget}
          onView={setViewTarget}
        />
      </div>
    </>
  );
}

function AllRequestsView({
  requests,
  total,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  setShowNewRequest,
  setAssignTarget,
  setViewTarget,
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, location, ID"
              className="pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {["All", "Pending", "On the Way", "Assigned", "Collected"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option>All</option>
            {WASTE_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setShowNewRequest(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800"
        >
          <Plus className="w-3.5 h-3.5" /> New Request
        </button>
      </div>
      <p className="px-5 pt-3 text-xs text-gray-400">
        Showing {requests.length} of {total} requests
      </p>
      <RequestsTable
        requests={requests}
        onAssign={setAssignTarget}
        onView={setViewTarget}
        emptyLabel="No requests match your filters"
      />
    </div>
  );
}

function AssignCollectorView({ unassigned, availableCollectors, onAssign }) {
  const [picks, setPicks] = useState({});

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-200">
        <h2 className="font-semibold text-gray-900">Unassigned pickups</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          Pick a collector for each pending request, then confirm.
        </p>
      </div>
      <div className="divide-y divide-gray-100">
        {unassigned.length === 0 && (
          <p className="px-5 py-10 text-center text-gray-400">
            Nothing waiting on a collector right now.
          </p>
        )}
        {unassigned.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
          >
            <div>
              <p className="font-medium text-gray-900">
                {r.name}{" "}
                <span className="text-gray-400 font-normal">· #{r.id}</span>
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {r.location} · {r.type} · {r.date}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={picks[r.id] || ""}
                onChange={(e) =>
                  setPicks((p) => ({ ...p, [r.id]: e.target.value }))
                }
                className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="">Choose collector</option>
                {availableCollectors.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                disabled={!picks[r.id]}
                onClick={() => onAssign(r.id, picks[r.id])}
                className="px-3 py-2 rounded-md bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Assign
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CollectorsView({ collectors, onToggle }) {
  const statusDot = {
    Available: "bg-emerald-500",
    "On Route": "bg-blue-500",
    "Off Duty": "bg-gray-400",
  };
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {collectors.map((c) => (
        <div
          key={c.id}
          className="bg-white rounded-xl border border-gray-200 p-5"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="font-medium text-gray-900">{c.name}</p>
              <div className="flex items-center gap-1.5 mt-1">
                <span
                  className={`w-2 h-2 rounded-full ${statusDot[c.status]}`}
                />
                <span className="text-xs text-gray-500">{c.status}</span>
              </div>
            </div>
            <button
              onClick={() => onToggle(c)}
              title={c.status === "Off Duty" ? "Set available" : "Set off duty"}
              className="text-gray-400 hover:text-emerald-700"
            >
              <Power className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Collected today:{" "}
            <span className="font-medium text-gray-900">
              {c.completedToday}
            </span>
          </p>
        </div>
      ))}
    </div>
  );
}

function UsersView({ users }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="text-xs uppercase tracking-wide text-gray-400 border-b border-gray-200">
            <th className="py-3 px-4 font-medium">Name</th>
            <th className="py-3 px-4 font-medium">Location</th>
            <th className="py-3 px-4 font-medium">Requests submitted</th>
            <th className="py-3 px-4 font-medium">Most recent</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.name} className="border-b border-gray-100 last:border-0">
              <td className="py-3 px-4 font-medium text-gray-900">{u.name}</td>
              <td className="py-3 px-4 text-gray-600">{u.location}</td>
              <td className="py-3 px-4 text-gray-600">{u.requestCount}</td>
              <td className="py-3 px-4 text-gray-600">{u.lastDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Bar({ label, count, max, colorClass }) {
  const pct = max ? Math.round((count / max) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-700">{label}</span>
        <span className="text-gray-500">{count}</span>
      </div>
      <div className="h-2 rounded-full bg-gray-100">
        <div
          className={`h-2 rounded-full ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function ReportsView({ requests, collectors }) {
  const byType = WASTE_TYPES.map((t) => ({
    label: t,
    count: requests.filter((r) => r.type === t).length,
  }));
  const byStatus = ["Pending", "On the Way", "Assigned", "Collected"].map(
    (s) => ({
      label: s,
      count: requests.filter((r) => r.status === s).length,
    }),
  );
  const maxType = Math.max(1, ...byType.map((b) => b.count));
  const maxStatus = Math.max(1, ...byStatus.map((b) => b.count));
  const topCollectors = [...collectors]
    .sort((a, b) => b.completedToday - a.completedToday)
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-4">
          Requests by waste type
        </h2>
        <div className="space-y-3">
          {byType.map((b) => (
            <Bar
              key={b.label}
              label={b.label}
              count={b.count}
              max={maxType}
              colorClass="bg-emerald-600"
            />
          ))}
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Requests by status</h2>
        <div className="space-y-3">
          {byStatus.map((b) => (
            <Bar
              key={b.label}
              label={b.label}
              count={b.count}
              max={maxStatus}
              colorClass="bg-amber-500"
            />
          ))}
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-5 lg:col-span-2">
        <h2 className="font-semibold text-gray-900 mb-4">
          Top collectors today
        </h2>
        <div className="space-y-3">
          {topCollectors.map((c) => (
            <Bar
              key={c.id}
              label={c.name}
              count={c.completedToday}
              max={Math.max(1, topCollectors[0].completedToday)}
              colorClass="bg-blue-500"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsView({ settings, setSettings, onSave, saved }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-lg">
      <h2 className="font-semibold text-gray-900 mb-4">General settings</h2>
      <label className="block text-sm text-gray-600 mb-1">
        Default service city
      </label>
      <input
        value={settings.defaultCity}
        onChange={(e) =>
          setSettings((s) => ({ ...s, defaultCity: e.target.value }))
        }
        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 mb-4"
      />

      <div className="flex items-center justify-between py-3 border-t border-gray-100">
        <div>
          <p className="text-sm font-medium text-gray-900">
            Auto-assign nearest collector
          </p>
          <p className="text-xs text-gray-500">
            Skip manual assignment for new pickups
          </p>
        </div>
        <button
          onClick={() =>
            setSettings((s) => ({ ...s, autoAssign: !s.autoAssign }))
          }
          className={`w-11 h-6 rounded-full relative transition-colors ${settings.autoAssign ? "bg-emerald-600" : "bg-gray-300"}`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${settings.autoAssign ? "translate-x-5" : ""}`}
          />
        </button>
      </div>

      <div className="flex items-center justify-between py-3 border-t border-gray-100">
        <div>
          <p className="text-sm font-medium text-gray-900">Email alerts</p>
          <p className="text-xs text-gray-500">
            Notify admins when a request comes in
          </p>
        </div>
        <button
          onClick={() =>
            setSettings((s) => ({ ...s, emailAlerts: !s.emailAlerts }))
          }
          className={`w-11 h-6 rounded-full relative transition-colors ${settings.emailAlerts ? "bg-emerald-600" : "bg-gray-300"}`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${settings.emailAlerts ? "translate-x-5" : ""}`}
          />
        </button>
      </div>

      <button
        onClick={onSave}
        className="mt-5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800"
      >
        {saved ? "Saved ✓" : "Save changes"}
      </button>
    </div>
  );
}

/* --------------------------------- modals --------------------------------- */

function NewRequestModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: "",
    location: LOCATIONS[0],
    type: WASTE_TYPES[0],
  });
  const valid = form.name.trim().length > 0;

  return (
    <Modal title="New pickup request" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            Customer name
          </label>
          <input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Sunita Pradhan"
            className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Location</label>
          <select
            value={form.location}
            onChange={(e) =>
              setForm((f) => ({ ...f, location: e.target.value }))
            }
            className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {LOCATIONS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Waste type</label>
          <select
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {WASTE_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          disabled={!valid}
          onClick={() => onSubmit(form)}
          className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Create request
        </button>
      </div>
    </Modal>
  );
}

function AssignModal({ request, collectors, onClose, onConfirm }) {
  const [choice, setChoice] = useState("");
  return (
    <Modal title={`Assign collector — #${request.id}`} onClose={onClose}>
      <p className="text-sm text-gray-500 mb-4">
        {request.name} · {request.location} · {request.type}
      </p>
      {collectors.length === 0 ? (
        <p className="text-sm text-amber-600">
          No collectors are available right now.
        </p>
      ) : (
        <select
          value={choice}
          onChange={(e) => setChoice(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
        >
          <option value="">Choose collector</option>
          {collectors.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      )}
      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          disabled={!choice}
          onClick={() => onConfirm(choice)}
          className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Confirm assignment
        </button>
      </div>
    </Modal>
  );
}

function ViewModal({ request, onClose, onMarkCollected }) {
  const canComplete =
    request.status === "Assigned" || request.status === "On the Way";
  return (
    <Modal title={`#${request.id}`} onClose={onClose}>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-gray-500">Customer</dt>
          <dd className="font-medium text-gray-900">{request.name}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500">Location</dt>
          <dd className="text-gray-900">{request.location}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500">Waste type</dt>
          <dd className="text-gray-900">{request.type}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500">Date</dt>
          <dd className="text-gray-900">{request.date}</dd>
        </div>
        <div className="flex justify-between items-center">
          <dt className="text-gray-500">Status</dt>
          <dd>
            <StatusBadge status={request.status} />
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500">Collector</dt>
          <dd className="text-gray-900">{request.collector || "—"}</dd>
        </div>
      </dl>
      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm hover:bg-gray-50"
        >
          Close
        </button>
        {canComplete && (
          <button
            onClick={onMarkCollected}
            className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800"
          >
            Mark as collected
          </button>
        )}
      </div>
    </Modal>
  );
}
