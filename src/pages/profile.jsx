import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

const inputBase =
  "w-full text-sm text-gray-900 bg-white border rounded-lg px-3 py-2.5 outline-none transition-all focus:border-[#2d8a47] focus:ring-2 focus:ring-[#2d8a47]/10";

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13.5px] font-medium text-gray-700">{label}</label>
      {children}
    </div>
  );
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(user || {});
  const [saved, setSaved] = useState(false);

  if (!user) return null; // ProtectedRoute should prevent this anyway

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSave() {
    updateProfile(form);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleCancel() {
    setForm(user);
    setEditing(false);
  }

  const initial = user.fullName?.[0]?.toUpperCase() || user.username[0].toUpperCase();

  // Fields shown vary slightly per role
  const roleFields = {
    resident: [
      { name: "phone", label: "Phone Number" },
      { name: "address", label: "Address" },
    ],
    admin: [{ name: "department", label: "Department" }],
    collector: [
      { name: "zone", label: "Zone" },
      { name: "vehicle", label: "Vehicle" },
    ],
  };

  return (
    <div className="max-w-xl">
      <div className="bg-white border border-gray-200 rounded-xl p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-[#2d8a47] text-white flex items-center justify-center font-bold text-2xl">
            {initial}
          </div>
          <div>
            <p className="font-['Sora'] text-lg font-bold text-[#1a2e1c]">
              {user.fullName}
            </p>
            <p className="text-sm text-gray-500 capitalize">{user.role} account</p>
          </div>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="ml-auto text-sm font-medium text-[#2d8a47] border border-[#2d8a47] rounded-lg px-4 py-1.5 hover:bg-[#eaf3de] transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>

        {saved && (
          <p className="text-sm text-emerald-600 bg-emerald-50 rounded-lg px-3 py-2 mb-4">
            Profile updated successfully.
          </p>
        )}

        {!editing ? (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Username</dt>
              <dd className="text-gray-900 font-medium">{user.username}</dd>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Email</dt>
              <dd className="text-gray-900 font-medium">{user.email}</dd>
            </div>
            {roleFields[user.role]?.map((f) => (
              <div key={f.name} className="flex justify-between border-b border-gray-100 pb-2 last:border-0">
                <dt className="text-gray-500">{f.label}</dt>
                <dd className="text-gray-900 font-medium">{user[f.name] || "—"}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="space-y-4">
            <Field label="Full Name">
              <input
                name="fullName"
                value={form.fullName || ""}
                onChange={handleChange}
                className={inputBase}
              />
            </Field>
            <Field label="Email">
              <input
                name="email"
                value={form.email || ""}
                onChange={handleChange}
                className={inputBase}
              />
            </Field>
            {roleFields[user.role]?.map((f) => (
              <Field key={f.name} label={f.label}>
                <input
                  name={f.name}
                  value={form[f.name] || ""}
                  onChange={handleChange}
                  className={inputBase}
                />
              </Field>
            ))}

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSave}
                className="bg-[#2d8a47] text-white text-sm font-semibold rounded-lg px-5 py-2.5 hover:bg-[#256e3a] transition-colors"
              >
                Save Changes
              </button>
              <button
                onClick={handleCancel}
                className="text-sm font-medium text-gray-600 border border-gray-300 rounded-lg px-5 py-2.5 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}