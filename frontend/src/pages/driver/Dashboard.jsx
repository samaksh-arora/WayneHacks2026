import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { useAuth } from "../../hooks/useAuth";
import { formatPrice, formatOrderId } from "../../utils/orderHelpers";

const STATUS_COLOR = {
  picked_up: "#2563eb",
  at_laundromat: "#7c3aed",
  out_for_delivery: "#d97706",
};

const STATUS_LABEL = {
  picked_up: "Picked Up",
  at_laundromat: "At Laundromat",
  out_for_delivery: "Out for Delivery",
};

export default function DriverDashboard() {
  const { orders, loading } = useOrders();
  const { profile } = useAuth();
  const navigate = useNavigate();

  const myActive = orders.filter(o =>
    ["picked_up", "at_laundromat", "out_for_delivery"].includes(o.status)
  );
  const myDelivered = orders.filter(o => o.status === "delivered");
  const queueCount = orders.filter(o => o.status === "scheduled" && !o.driver_id).length;
  const earnings = myDelivered.reduce((sum, o) => sum + (o.total_cents ?? 0), 0);

  return (
    <div style={{
      maxWidth: 520,
      margin: "0 auto",
      padding: "24px 16px 48px",
    }}>
      <div style={{ marginBottom: 28 }}>
        <p style={{ color: "#555", fontSize: 13, letterSpacing: 1, textTransform: "uppercase", margin: "0 0 4px" }}>
          Welcome back
        </p>
        <h1 style={{ color: "#f0f0f0", fontSize: 28, fontWeight: 800, margin: 0 }}>
          {profile?.full_name?.split(" ")[0] ?? "Driver"}
        </h1>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 12,
        marginBottom: 28,
      }}>
        <StatCard label="Active" value={loading ? "—" : myActive.length} />
        <StatCard label="In Queue" value={loading ? "—" : queueCount} />
        <StatCard label="Delivered" value={loading ? "—" : myDelivered.length} />
        <StatCard label="Earnings" value={loading ? "—" : formatPrice(earnings)} highlight />
      </div>

      {myActive.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <p style={{
            color: "#555",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            margin: "0 0 12px",
          }}>
            Active Orders
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {myActive.map(o => (
              <button
                key={o.id}
                onClick={() => navigate(`/driver/order/${o.id}`)}
                style={{
                  background: "#1c1c1c",
                  border: "1px solid #2a2a2a",
                  borderRadius: 10,
                  padding: "14px 16px",
                  cursor: "pointer",
                  textAlign: "left",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <span style={{
                    display: "block",
                    color: "#888",
                    fontSize: 11,
                    fontFamily: "monospace",
                    letterSpacing: 1,
                    marginBottom: 2,
                  }}>
                    {formatOrderId(o.id)}
                  </span>
                  <span style={{
                    display: "block",
                    color: "#ccc",
                    fontSize: 14,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}>
                    {o.pickup_address}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  <span style={{ color: STATUS_COLOR[o.status] ?? "#555", fontSize: 12, fontWeight: 600 }}>
                    {STATUS_LABEL[o.status] ?? o.status}
                  </span>
                  <div style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: STATUS_COLOR[o.status] ?? "#3b3b3b",
                  }} />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => navigate("/driver/queue")}
        style={{
          width: "100%",
          background: "#2563eb",
          color: "#fff",
          border: "none",
          borderRadius: 10,
          padding: "18px 0",
          fontSize: 17,
          fontWeight: 700,
          cursor: "pointer",
          letterSpacing: 0.5,
        }}
      >
        {queueCount > 0 ? `View Queue (${queueCount})` : "View Queue"}
      </button>
    </div>
  );
}

function StatCard({ label, value, highlight }) {
  return (
    <div style={{
      background: "#1c1c1c",
      border: "1px solid #2a2a2a",
      borderRadius: 10,
      padding: "16px",
    }}>
      <p style={{
        color: "#555",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 2,
        textTransform: "uppercase",
        margin: "0 0 8px",
      }}>
        {label}
      </p>
      <p style={{
        color: highlight ? "#4ade80" : "#f0f0f0",
        fontSize: 24,
        fontWeight: 800,
        margin: 0,
      }}>
        {value}
      </p>
    </div>
  );
}
