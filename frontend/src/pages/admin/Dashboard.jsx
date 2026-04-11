import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import StatsCard from "../../components/admin/StatsCard";
import OrdersTable from "../../components/admin/OrdersTable";
import { formatPrice } from "../../utils/orderHelpers";

const STATUS_BUCKETS = [
  { key: "scheduled",        label: "Scheduled",        color: "#3b82f6" },
  { key: "picked_up",        label: "Picked Up",        color: "#818cf8" },
  { key: "at_laundromat",    label: "At Laundromat",    color: "#a78bfa" },
  { key: "out_for_delivery", label: "Out for Delivery", color: "#f59e0b" },
  { key: "delivered",        label: "Delivered",        color: "#4ade80" },
  { key: "cancelled",        label: "Cancelled",        color: "#f87171" },
];

export default function AdminDashboard() {
  const { orders, loading } = useOrders();
  const navigate = useNavigate();

  const totalRevenue = orders
    .filter(o => o.status === "delivered" && o.total_cents != null)
    .reduce((sum, o) => sum + o.total_cents, 0);

  const activeOrders = orders.filter(o =>
    ["scheduled", "picked_up", "at_laundromat", "out_for_delivery"].includes(o.status)
  );
  const deliveredOrders = orders.filter(o => o.status === "delivered");
  const avgOrderValue = deliveredOrders.length > 0
    ? Math.round(totalRevenue / deliveredOrders.length)
    : 0;

  const recentOrders = [...orders].slice(0, 5);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 20px 48px" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: "#f0f0f0", fontSize: 28, fontWeight: 800, margin: 0 }}>
          Dashboard
        </h1>
        <p style={{ color: "#555", fontSize: 14, margin: "6px 0 0" }}>
          Live overview of all Sudsly orders
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 12,
        marginBottom: 32,
      }}>
        <StatsCard label="Total Orders" value={loading ? "—" : orders.length} />
        <StatsCard label="Active Orders" value={loading ? "—" : activeOrders.length} color="#3b82f6" />
        <StatsCard label="Delivered" value={loading ? "—" : deliveredOrders.length} color="#4ade80" />
        <StatsCard
          label="Total Revenue"
          value={loading ? "—" : formatPrice(totalRevenue)}
          color="#4ade80"
          sub={deliveredOrders.length > 0 ? `avg ${formatPrice(avgOrderValue)} / order` : null}
        />
      </div>

      <div style={{ marginBottom: 32 }}>
        <p style={{
          color: "#555",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2,
          textTransform: "uppercase",
          margin: "0 0 12px",
        }}>
          Status Breakdown
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {STATUS_BUCKETS.map(({ key, label, color }) => {
            const count = orders.filter(o => o.status === key).length;
            return (
              <button
                key={key}
                onClick={() => navigate("/admin/orders")}
                style={{
                  background: "#1c1c1c",
                  border: "1px solid #2a2a2a",
                  borderRadius: 8,
                  padding: "10px 16px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: color }} />
                <span style={{ color: "#888", fontSize: 12 }}>{label}</span>
                <span style={{ color: "#f0f0f0", fontWeight: 700, fontSize: 14 }}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}>
          <p style={{
            color: "#555",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            margin: 0,
          }}>
            Recent Orders
          </p>
          <button
            onClick={() => navigate("/admin/orders")}
            style={{
              background: "none",
              border: "none",
              color: "#3b82f6",
              fontSize: 13,
              cursor: "pointer",
              padding: 0,
            }}
          >
            View all →
          </button>
        </div>
        <div style={{
          background: "#111",
          border: "1px solid #1e1e1e",
          borderRadius: 10,
          overflow: "hidden",
        }}>
          <OrdersTable orders={recentOrders} />
        </div>
      </div>
    </div>
  );
}
