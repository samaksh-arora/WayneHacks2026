import { NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const navigate = useNavigate();
  const { profile } = useAuth();

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  return (
    <nav style={{
      background: "#111",
      borderBottom: "1px solid #1a1a1a",
      padding: "0 16px",
      display: "flex",
      alignItems: "center",
      height: 52,
      position: "sticky",
      top: 0,
      zIndex: 10,
    }}>
      <span style={{
        color: "#fff",
        fontWeight: 800,
        fontSize: 16,
        letterSpacing: 0.3,
        flex: 1,
      }}>
        Sudsly
      </span>

      <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
        <NavItem to="/customer" label="Home" end />
        <NavItem to="/customer/schedule" label="Schedule" />
        <NavItem to="/customer/history" label="History" />

        {profile?.full_name && (
          <span style={{
            color: "#333",
            fontSize: 13,
            padding: "0 10px",
            borderLeft: "1px solid #1e1e1e",
            marginLeft: 4,
          }}>
            {profile.full_name.split(" ")[0]}
          </span>
        )}

        <button
          onClick={handleLogout}
          style={{
            background: "none",
            border: "none",
            color: "#444",
            fontSize: 13,
            cursor: "pointer",
            padding: "6px 10px",
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

function NavItem({ to, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      style={({ isActive }) => ({
        color: isActive ? "#f0f0f0" : "#555",
        textDecoration: "none",
        fontSize: 14,
        fontWeight: isActive ? 600 : 400,
        padding: "6px 10px",
        borderRadius: 6,
        background: isActive ? "#1c1c1c" : "transparent",
        transition: "color 0.15s, background 0.15s",
      })}
    >
      {label}
    </NavLink>
  );
}
