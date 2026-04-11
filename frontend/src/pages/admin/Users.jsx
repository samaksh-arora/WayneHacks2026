import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

const ROLE_COLOR = {
  customer: { bg: "#1a2340", text: "#3b82f6" },
  driver:   { bg: "#1e1040", text: "#a78bfa" },
  admin:    { bg: "#2a1a00", text: "#f59e0b" },
};

function RoleBadge({ role }) {
  const colors = ROLE_COLOR[role] ?? { bg: "#1a1a1a", text: "#888" };
  return (
    <span style={{
      background: colors.bg,
      color: colors.text,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: 1,
      padding: "3px 8px",
      borderRadius: 5,
      textTransform: "uppercase",
    }}>
      {role}
    </span>
  );
}

function formatDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminUsers() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    async function fetchProfiles() {
      setLoading(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error) setProfiles(data ?? []);
      setLoading(false);
    }
    fetchProfiles();
  }, []);

  const filtered = filter === "all" ? profiles : profiles.filter(p => p.role === filter);

  const counts = {
    customer: profiles.filter(p => p.role === "customer").length,
    driver:   profiles.filter(p => p.role === "driver").length,
    admin:    profiles.filter(p => p.role === "admin").length,
  };

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 20px 48px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ color: "#f0f0f0", fontSize: 28, fontWeight: 800, margin: 0 }}>
          Users
        </h1>
        <p style={{ color: "#555", fontSize: 14, margin: "6px 0 0" }}>
          {loading ? "Loading…" : `${profiles.length} total user${profiles.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 20 }}>
        {[
          { key: "all",      label: "All",      count: profiles.length },
          { key: "customer", label: "Customers", count: counts.customer },
          { key: "driver",   label: "Drivers",   count: counts.driver },
          { key: "admin",    label: "Admins",    count: counts.admin },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              background: filter === f.key ? "#1c1c1c" : "transparent",
              color: filter === f.key ? "#f0f0f0" : "#555",
              border: filter === f.key ? "1px solid #2a2a2a" : "1px solid transparent",
              borderRadius: 6,
              padding: "6px 12px",
              fontSize: 13,
              fontWeight: filter === f.key ? 600 : 400,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {f.label}
            <span style={{ color: "#444", marginLeft: 6, fontSize: 12 }}>{f.count}</span>
          </button>
        ))}
      </div>

      <div style={{
        background: "#111",
        border: "1px solid #1e1e1e",
        borderRadius: 10,
        overflow: "hidden",
      }}>
        {loading ? (
          <div style={{
            textAlign: "center",
            padding: "48px 0",
            color: "#444",
            fontSize: 13,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}>
            Loading…
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0" }}>
            <p style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "#3a3a3a" }}>No users</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr>
                  {["Name", "Role", "Phone", "Joined"].map(h => (
                    <th key={h} style={{
                      textAlign: "left",
                      padding: "10px 14px",
                      color: "#555",
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: 2,
                      textTransform: "uppercase",
                      borderBottom: "1px solid #1e1e1e",
                      whiteSpace: "nowrap",
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((profile, i) => (
                  <tr key={profile.id} style={{ background: i % 2 === 0 ? "transparent" : "#0f0f0f" }}>
                    <td style={{ padding: "12px 14px", color: "#ccc", fontWeight: 500 }}>
                      {profile.full_name ?? "—"}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <RoleBadge role={profile.role} />
                    </td>
                    <td style={{ padding: "12px 14px", color: "#555" }}>
                      {profile.phone ?? "—"}
                    </td>
                    <td style={{ padding: "12px 14px", color: "#555", whiteSpace: "nowrap" }}>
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
