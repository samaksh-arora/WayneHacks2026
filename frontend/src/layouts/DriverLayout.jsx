import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { HomeIcon, ClipboardListIcon, StarIcon } from "../components/shared/Icons";

// ── Design tokens ────────────────────────────────────────────────────
const NAV_BORDER = "1px solid rgba(255, 255, 255, 0.07)";

function BottomNavItem({ to, end, Icon, label }) {
  return (
    <NavLink
      to={to}
      end={end}
      style={({ isActive }) => ({
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "5px",
        padding: "10px 0 12px",
        color: isActive ? "#FFFFFF" : "#444444",
        textDecoration: "none",
        fontSize: "10px",
        fontWeight: 700,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        transition: "color 0.2s",
      })}
    >
      <Icon size={22} />
      {label}
    </NavLink>
  );
}

export default function DriverLayout() {
  const navigate = useNavigate();

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  return (
    <div className="driver-canvas">
      {/* ── Top header ───────────────────────────────────────────────── */}
      <header
        className="glass-nav"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          borderBottom: NAV_BORDER,
        }}
      >
        <div
          style={{
            maxWidth: 768,
            margin: "0 auto",
            padding: "0 20px",
            height: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Wordmark */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: "linear-gradient(135deg, #276EF1 0%, #1A4FCC 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 16px rgba(39,110,241,0.45)",
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 900,
                  letterSpacing: "-0.5px",
                }}
              >
                S
              </span>
            </div>
            <span
              style={{
                fontSize: 15,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: "-0.3px",
              }}
            >
              Sudsly
            </span>
            <span
              style={{
                fontSize: 9,
                fontWeight: 800,
                color: "#276EF1",
                background: "rgba(39,110,241,0.12)",
                border: "1px solid rgba(39,110,241,0.22)",
                padding: "2px 8px",
                borderRadius: 100,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              Driver
            </span>
          </div>

          {/* Sign out */}
          <button
            onClick={handleSignOut}
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#555",
              background: "none",
              border: "none",
              cursor: "pointer",
              letterSpacing: "0.02em",
              padding: "6px 0",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#FFFFFF")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#555")}
          >
            Sign out
          </button>
        </div>
      </header>

      {/* ── Page content ─────────────────────────────────────────────── */}
      <main style={{ maxWidth: 768, margin: "0 auto", padding: "24px 16px 110px" }}>
        <Outlet />
      </main>

      {/* ── Bottom navigation ─────────────────────────────────────────── */}
      <nav
        className="glass-nav"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          borderTop: NAV_BORDER,
        }}
      >
        <div style={{ maxWidth: 768, margin: "0 auto", display: "flex" }}>
          <BottomNavItem to="/driver" end Icon={HomeIcon} label="Dashboard" />
          <BottomNavItem to="/driver/queue" Icon={ClipboardListIcon} label="Queue" />
          <BottomNavItem to="/driver/reviews" Icon={StarIcon} label="Reviews" />
        </div>
      </nav>
    </div>
  );
}
