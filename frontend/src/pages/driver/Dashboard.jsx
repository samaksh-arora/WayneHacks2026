import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { useAuth } from "../../hooks/useAuth";
import OrderQRCode from "../../components/customer/OrderQRCode";
import StatusBadge from "../../components/shared/StatusBadge";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { MapPinIcon, ClockIcon, ChevronRightIcon } from "../../components/shared/Icons";

// ── Helpers ──────────────────────────────────────────────────────────

function formatPickupTime(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return isToday
    ? `Today at ${time}`
    : `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} at ${time}`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

// ── Sub-components ───────────────────────────────────────────────────

function StatTile({ value, label }) {
  return (
    <div
      className="glass"
      style={{ flex: 1, padding: "16px 14px 14px", textAlign: "center" }}
    >
      <p className="data-value" style={{ fontSize: 26 }}>
        {value}
      </p>
      <p className="data-label" style={{ marginTop: 6 }}>
        {label}
      </p>
    </div>
  );
}

function AssignmentCard({ order, onClick }) {
  return (
    <button
      onClick={onClick}
      className="glass glass-hover"
      style={{
        width: "100%",
        textAlign: "left",
        padding: "20px",
        cursor: "pointer",
        background: "rgba(255,255,255,0.04)",
      }}
    >
      {/* Row: name + status + chevron */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <p
            style={{
              fontSize: 17,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: "-0.2px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {order.customer_name ?? "Customer"}
          </p>

          {/* Address */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginTop: 6,
              color: "#888",
            }}
          >
            <MapPinIcon size={13} style={{ flexShrink: 0 }} />
            <span
              style={{
                fontSize: 13,
                fontWeight: 500,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {order.pickup_address}
            </span>
          </div>

          {/* Time */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginTop: 4,
              color: "#555",
            }}
          >
            <ClockIcon size={13} style={{ flexShrink: 0 }} />
            <span style={{ fontSize: 13, fontWeight: 500 }}>
              {formatPickupTime(order.pickup_time)}
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 6,
            flexShrink: 0,
          }}
        >
          <StatusBadge status={order.status} />
          <ChevronRightIcon size={16} style={{ color: "#444" }} />
        </div>
      </div>

      <OrderQRCode order={order} label="Scan to confirm pickup / delivery" />
    </button>
  );
}

// ── Main page ────────────────────────────────────────────────────────

export default function DriverDashboard() {
  const { orders, loading } = useOrders();
  const { profile } = useAuth();
  const navigate = useNavigate();

  if (loading) return <LoadingSpinner />;

  const firstName = profile?.full_name?.split(" ")[0] ?? "Driver";
  const activeOrders = orders.filter(
    (o) =>
      ["picked_up", "at_laundromat", "out_for_delivery", "scheduled"].includes(o.status) &&
      o.driver_id
  );
  const queueCount = orders.filter((o) => o.status === "scheduled" && !o.driver_id).length;
  const completedCount = orders.filter((o) => o.status === "delivered" && o.driver_id).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* ── Hero header ──────────────────────────────────────────── */}
      <div style={{ paddingBottom: 4 }}>
        <p className="data-label" style={{ marginBottom: 6 }}>
          {getGreeting()}
        </p>
        <h1
          style={{
            fontSize: 34,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "-1px",
            lineHeight: 1.05,
            margin: 0,
          }}
        >
          {firstName}
        </h1>

        {/* Online status indicator */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            marginTop: 12,
            background: "rgba(5, 163, 87, 0.12)",
            border: "1px solid rgba(5, 163, 87, 0.2)",
            borderRadius: 100,
            padding: "5px 12px",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "#05A357",
              boxShadow: "0 0 6px #05A357",
              animation: "pulse 2s infinite",
              display: "block",
            }}
          />
          <span
            style={{ fontSize: 12, fontWeight: 700, color: "#05A357", letterSpacing: "0.04em" }}
          >
            Online
          </span>
        </div>
      </div>

      {/* ── Stats row ────────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 10 }}>
        <StatTile value={activeOrders.length} label="Active" />
        <StatTile value={queueCount} label="In Queue" />
        <StatTile value={completedCount} label="Completed" />
      </div>

      {/* ── Queue CTA ────────────────────────────────────────────── */}
      {queueCount > 0 && (
        <button className="driver-cta" onClick={() => navigate("/driver/queue")}>
          View Order Queue
          <span
            style={{
              background: "rgba(255,255,255,0.18)",
              borderRadius: 100,
              padding: "2px 10px",
              fontSize: 13,
              fontWeight: 900,
            }}
          >
            {queueCount}
          </span>
        </button>
      )}

      {/* ── Active assignments ───────────────────────────────────── */}
      {activeOrders.length > 0 && (
        <div>
          <p className="data-label" style={{ marginBottom: 12, paddingLeft: 2 }}>
            Active Assignments
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {activeOrders.map((order) => (
              <AssignmentCard
                key={order.id}
                order={order}
                onClick={() => navigate(`/driver/order/${order.id}`)}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Empty state ──────────────────────────────────────────── */}
      {activeOrders.length === 0 && queueCount === 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "64px 0",
            gap: 12,
          }}
        >
          <div
            className="glass"
            style={{
              width: 80,
              height: 80,
              borderRadius: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 4,
            }}
          >
            <ClipboardListIconLarge />
          </div>
          <p
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: "-0.3px",
            }}
          >
            All clear
          </p>
          <p
            style={{
              fontSize: 14,
              color: "#555",
              fontWeight: 500,
              textAlign: "center",
              maxWidth: 240,
              lineHeight: 1.5,
            }}
          >
            New pickup requests will appear here when customers schedule laundry.
          </p>
        </div>
      )}

      {/* Pulse keyframe */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}

function ClipboardListIconLarge() {
  return (
    <svg
      width={32}
      height={32}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#444"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="2" />
      <line x1="9" y1="12" x2="15" y2="12" />
      <line x1="9" y1="16" x2="13" y2="16" />
    </svg>
  );
}
