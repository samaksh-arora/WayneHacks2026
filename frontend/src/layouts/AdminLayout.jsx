import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function AdminLayout() {
  const navigate = useNavigate();

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  return (
    <div style={{ background: "#0a0a0a", minHeight: "100dvh", color: "#f0f0f0" }}>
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
        gap: 4,
      }}>
        <span style={{
          color: "#fff",
          fontWeight: 800,
          fontSize: 16,
          letterSpacing: 0.3,
          marginRight: "auto",
        }}>
          Sudsly <span style={{ color: "#7c3aed" }}>Admin</span>
        </span>

        <NavItem to="/admin" label="Dashboard" end />
        <NavItem to="/admin/orders" label="Orders" />
        <NavItem to="/admin/revenue" label="Revenue" />
        <NavItem to="/admin/users" label="Users" />

        <button
          onClick={handleLogout}
          style={{
            background: "none",
            border: "none",
            color: "#444",
            fontSize: 13,
            cursor: "pointer",
            padding: "6px 10px",
            marginLeft: 6,
          }}
        >
          Logout
        </button>
      </nav>

      <Outlet />
    </div>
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
        whiteSpace: "nowrap",
      })}
    >
      {label}
    </NavLink>
  );
}
