import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

const ROLE_CLASSES = {
  customer: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  driver: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  admin: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
};

function RoleBadge({ role }) {
  const classes = ROLE_CLASSES[role] ?? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${classes}`}>
      {role}
    </span>
  );
}

function formatDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function AdminUsers() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setProfiles(data ?? []);
        setLoading(false);
      });
  }, []);

  const filtered = filter === "all" ? profiles : profiles.filter((p) => p.role === filter);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading">Users</h1>
        <p className="page-subheading">{profiles.length} registered users</p>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: "all", label: "All", count: profiles.length },
          { key: "customer", label: "Customers", count: profiles.filter((p) => p.role === "customer").length },
          { key: "driver", label: "Drivers", count: profiles.filter((p) => p.role === "driver").length },
          { key: "admin", label: "Admins", count: profiles.filter((p) => p.role === "admin").length },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-colors
              ${filter === key
                ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
          >
            {label}
            {count > 0 && <span className="ml-1.5 opacity-60">{count}</span>}
          </button>
        ))}
      </div>

      <div className="card-bordered overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 dark:text-gray-600">No users</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  {["Name", "Email", "Role", "Joined"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold text-gray-400 dark:text-gray-600 uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((profile, i) => (
                  <tr
                    key={profile.id}
                    className={`border-b border-gray-50 dark:border-gray-800/50 last:border-0 ${
                      i % 2 === 1 ? "bg-gray-50/50 dark:bg-gray-800/20" : ""
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">
                      {profile.full_name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                      {profile.email ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <RoleBadge role={profile.role} />
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {formatDate(profile.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
