import { NavLink } from "react-router-dom";

/**
 * Generic sidebar navigation component.
 *
 * Props:
 *   title      {string}   - Portal name shown at the top (e.g. "Sudsly Admin")
 *   accent     {string}   - Hex color for the title accent word (e.g. "#7c3aed")
 *   links      {Array}    - Array of { to, label, end? }
 *   onLogout   {Function} - Called when the Logout button is pressed
 */
export default function Sidebar({ title = "Sudsly", accent, links = [], onLogout }) {
  const [brand, ...rest] = title.split(" ");

  return (
    <aside style={{
      background: "#111",
      borderRight: "1px solid #1a1a1a",
      width: 220,
      minHeight: "100dvh",
      display: "flex",
      flexDirection: "column",
      padding: "20px 12px",
      position: "sticky",
      top: 0,
      flexShrink: 0,
    }}>
      {/* Brand */}
      <div style={{ padding: "4px 8px 24px", borderBottom: "1px solid #1a1a1a", marginBottom: 16 }}>
        <span style={{ color: "#fff", fontWeight: 800, fontSize: 16, letterSpacing: 0.3 }}>
          {brand}{" "}
          {rest.length > 0 && (
            <span style={{ color: accent ?? "#2563eb" }}>{rest.join(" ")}</span>
          )}
        </span>
      </div>

      {/* Nav links */}
      <nav style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            style={({ isActive }) => ({
              color: isActive ? "#f0f0f0" : "#555",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: isActive ? 600 : 400,
              padding: "9px 12px",
              borderRadius: 7,
              background: isActive ? "#1c1c1c" : "transparent",
              transition: "color 0.15s, background 0.15s",
              display: "block",
            })}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      {onLogout && (
        <button
          onClick={onLogout}
          style={{
            background: "none",
            border: "1px solid #1e1e1e",
            borderRadius: 7,
            color: "#3a3a3a",
            fontSize: 13,
            cursor: "pointer",
            padding: "9px 12px",
            textAlign: "left",
            transition: "color 0.15s",
          }}
        >
          Logout
        </button>
      )}
    </aside>
  );
}
