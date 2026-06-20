import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useRequests } from "../context/RequestsContext.jsx";

const SIDEBAR_LINKS = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <rect x="3" y="3" width="7" height="9" rx="1.5" fill="#60a5fa" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" fill="#f87171" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" fill="#34d399" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" fill="#fbbf24" />
      </svg>
    ),
  },
  {
    key: "tasks",
    label: "My Tasks",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M8 12l2.5 2.5L16 9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    key: "completed",
    label: "Completed",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
        <path d="M9 2h6l1 2h3a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3l1-2z" />
        <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    key: "profile",
    label: "Profile",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
      </svg>
    ),
  },
  {
    key: "logout",
    label: "Logout",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

function StatusBadge({ status }) {
  const styles = {
    Assigned: "text-violet-600",
    "On the Way": "text-blue-600",
    Collected: "text-gray-400",
  };
  return <span className={`font-medium ${styles[status] || "text-gray-600"}`}>{status}</span>;
}

function MapIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
      <path d="M3 6l5-2 6 2 5-2v14l-5 2-6-2-5 2V6z" fill="#bfdbfe" stroke="#3b82f6" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M8 4v14M14 6v14" stroke="#3b82f6" strokeWidth="1.2" />
    </svg>
  );
}

function TaskCard({ task, onMarkCollected }) {
  const isCollected = task.status === "Collected";

  return (
    <div className={`flex items-stretch border rounded-lg overflow-hidden transition-opacity ${isCollected ? "bg-gray-50 opacity-60" : "bg-white"} border-gray-200`}>
      <div className="flex-1 px-6 py-5 space-y-1.5 text-sm">
        <p className="text-gray-500">
          Location: <span className="text-gray-900 font-semibold">{task.location}, KTM</span>
        </p>
        <p className="text-gray-500">
          Type: <span className="text-gray-900 font-semibold">{task.type}</span>
        </p>
        <p className="text-gray-500">
          Date: <span className="text-blue-700 font-medium">{task.date}, {task.timeSlot}</span>
        </p>
        <p className="text-gray-500">
          Status: <StatusBadge status={task.status} />
        </p>
      </div>

      <button type="button" title="View on map" className="w-24 flex items-center justify-center bg-gray-100 hover:bg-gray-200 transition-colors border-l border-gray-200">
        <MapIcon />
      </button>

      <button
        type="button"
        disabled={isCollected}
        onClick={() => onMarkCollected(task.id)}
        className={`w-28 flex items-center justify-center text-center text-sm font-semibold text-white px-2 transition-colors ${
          isCollected ? "bg-gray-300 cursor-not-allowed" : "bg-[#2d8a47] hover:bg-[#256e3a]"
        }`}
      >
        {isCollected ? "Collected" : "Mark Collected"}
      </button>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 text-gray-400">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 mb-3">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M8 12h8M8 16h5" strokeLinecap="round" />
      </svg>
      <p className="text-sm">{message}</p>
    </div>
  );
}

function ProfilePanel({ user }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-8 max-w-md">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-full bg-[#b5713a] text-white flex items-center justify-center font-bold text-xl">
          {user.fullName[0]}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{user.fullName}</p>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between border-b border-gray-100 pb-2">
          <dt className="text-gray-500">Zone</dt>
          <dd className="text-gray-900 font-medium">{user.zone}</dd>
        </div>
        <div className="flex justify-between border-b border-gray-100 pb-2">
          <dt className="text-gray-500">Vehicle</dt>
          <dd className="text-gray-900 font-medium">{user.vehicle}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500">Status</dt>
          <dd className="text-green-600 font-medium">Active</dd>
        </div>
      </dl>
      <a
        href="/profile"
        className="inline-block mt-5 text-sm font-medium text-[#2d8a47] border border-[#2d8a47] rounded-lg px-4 py-1.5 hover:bg-[#eaf3de] transition-colors"
      >
        Edit full profile →
      </a>
    </div>
  );
}

const TITLES = {
  dashboard: "Dashboard",
  tasks: "My Assigned Tasks",
  completed: "Completed Pickups",
  profile: "My Profile",
};

export default function CollectorPanel() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { getByCollector, updateStatus } = useRequests();
  const [activeTab, setActiveTab] = useState("tasks");

  const myTasks = getByCollector(user.fullName);
  const activeTasks = myTasks.filter((t) => t.status !== "Collected");
  const completedTasks = myTasks.filter((t) => t.status === "Collected");

  function handleMarkCollected(id) {
    updateStatus(id, "Collected");
  }

  function handleSidebarClick(key) {
    if (key === "logout") {
      logout();
      navigate("/login");
      return;
    }
    setActiveTab(key);
  }

  return (
    <div className="min-h-screen flex bg-[#F5F6F5]">
      <aside className="w-44 bg-[#0f2417] text-white flex flex-col px-5 py-6">
        <p className="text-[11px] tracking-wide text-[#7fae8c] uppercase mb-1">Collector Panel</p>
        <p className="font-['Sora'] text-lg font-bold text-white mb-8">{user.fullName.split(" ")[0]}</p>

        <nav className="flex flex-col gap-1">
          {SIDEBAR_LINKS.map((link) => {
            const active = activeTab === link.key;
            return (
              <button
                key={link.key}
                type="button"
                onClick={() => handleSidebarClick(link.key)}
                className={`flex items-center gap-3 text-sm px-3 py-2.5 rounded-md transition-colors text-left ${
                  active ? "bg-[#2d8a47] text-white font-semibold" : "text-[#a9c4af] hover:text-white"
                }`}
              >
                {link.icon}
                {link.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1">
        <div className="flex items-center justify-between px-8 py-5 bg-[#F5F6F5]">
          <h1 className="font-['Sora'] text-2xl font-bold text-[#1a2e1c]">{TITLES[activeTab]}</h1>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#b5713a] text-white flex items-center justify-center font-semibold text-sm">
              {user.fullName[0]}
            </div>
            <span className="text-sm font-medium text-gray-700">{user.fullName}</span>
          </div>
        </div>

        <div className="px-8 pb-10 max-w-5xl">
          {activeTab === "dashboard" && (
            <div className="grid grid-cols-3 gap-4 mt-2">
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <p className="text-sm text-gray-500 mb-1">Assigned Today</p>
                <p className="text-2xl font-bold text-[#1a2e1c]">{activeTasks.length}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <p className="text-sm text-gray-500 mb-1">Completed Today</p>
                <p className="text-2xl font-bold text-[#1a2e1c]">{completedTasks.length}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <p className="text-sm text-gray-500 mb-1">Total Tasks</p>
                <p className="text-2xl font-bold text-[#1a2e1c]">{myTasks.length}</p>
              </div>
            </div>
          )}

          {activeTab === "tasks" && (
            <div className="space-y-4">
              {activeTasks.length === 0 ? (
                <EmptyState message="No active tasks right now. Check back later." />
              ) : (
                activeTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onMarkCollected={handleMarkCollected} />
                ))
              )}
            </div>
          )}

          {activeTab === "completed" && (
            <div className="space-y-4">
              {completedTasks.length === 0 ? (
                <EmptyState message="No pickups completed yet." />
              ) : (
                completedTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onMarkCollected={handleMarkCollected} />
                ))
              )}
            </div>
          )}

          {activeTab === "profile" && <ProfilePanel user={user} />}
        </div>
      </div>
    </div>
  );
}