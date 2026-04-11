import { useOrders } from "../../hooks/useOrders";
import StatsCard from "../../components/admin/StatsCard";
import RevenueChart from "../../components/admin/RevenueChart";
import { formatPrice } from "../../utils/orderHelpers";

const STATUS_BUCKETS = [
  { key: "scheduled",        label: "Scheduled",        color: "#3b82f6" },
  { key: "picked_up",        label: "Picked Up",        color: "#818cf8" },
  { key: "at_laundromat",    label: "At Laundromat",    color: "#a78bfa" },
  { key: "out_for_delivery", label: "Out for Delivery", color: "#f59e0b" },
  { key: "delivered",        label: "Delivered",        color: "#4ade80" },
];

export default function Revenue() {
  const { orders, loading } = useOrders();

  const delivered = orders.filter(o => o.status === "delivered" && o.total_cents != null);
  const pipeline  = orders.filter(o =>
    ["picked_up", "at_laundromat", "out_for_delivery"].includes(o.status) && o.total_cents != null
  );

  const totalRevenue  = delivered.reduce((s, o) => s + o.total_cents, 0);
  const pipelineValue = pipeline.reduce((s, o) => s + o.total_cents, 0);
  const avgOrderValue = delivered.length > 0 ? Math.round(totalRevenue / delivered.length) : 0;

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 20px 48px" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: "#f0f0f0", fontSize: 28, fontWeight: 800, margin: 0 }}>
          Revenue
        </h1>
        <p style={{ color: "#555", fontSize: 14, margin: "6px 0 0" }}>
          Earnings from delivered orders
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 12,
        marginBottom: 32,
      }}>
        <StatsCard
          label="Total Earned"
          value={loading ? "—" : formatPrice(totalRevenue)}
          color="#4ade80"
          sub={`${delivered.length} order${delivered.length !== 1 ? "s" : ""} delivered`}
        />
        <StatsCard
          label="In Pipeline"
          value={loading ? "—" : formatPrice(pipelineValue)}
          color="#f59e0b"
          sub={`${pipeline.length} order${pipeline.length !== 1 ? "s" : ""} active`}
        />
        <StatsCard
          label="Avg Order Value"
          value={loading ? "—" : formatPrice(avgOrderValue)}
          sub={delivered.length > 0 ? "delivered orders only" : "no completed orders yet"}
        />
      </div>

      <div style={{
        background: "#111",
        border: "1px solid #1e1e1e",
        borderRadius: 10,
        padding: "20px",
        marginBottom: 28,
      }}>
        <p style={{
          color: "#555",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2,
          textTransform: "uppercase",
          margin: "0 0 20px",
        }}>
          Revenue — Last 7 Days
        </p>
        <RevenueChart orders={orders} />
      </div>

      <div>
        <p style={{
          color: "#555",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2,
          textTransform: "uppercase",
          margin: "0 0 12px",
        }}>
          Value by Status
        </p>
        <div style={{
          background: "#111",
          border: "1px solid #1e1e1e",
          borderRadius: 10,
          overflow: "hidden",
        }}>
          {STATUS_BUCKETS.map(({ key, label, color }, i) => {
            const bucketOrders = orders.filter(o => o.status === key && o.total_cents != null);
            const bucketValue  = bucketOrders.reduce((s, o) => s + o.total_cents, 0);
            const maxValue = STATUS_BUCKETS.reduce((max, { key: k }) => {
              const v = orders.filter(o => o.status === k && o.total_cents != null)
                              .reduce((s, o) => s + o.total_cents, 0);
              return Math.max(max, v);
            }, 1);

            return (
              <div
                key={key}
                style={{
                  padding: "14px 20px",
                  borderBottom: i < STATUS_BUCKETS.length - 1 ? "1px solid #1a1a1a" : "none",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: color }} />
                    <span style={{ color: "#888", fontSize: 13 }}>{label}</span>
                    <span style={{ color: "#444", fontSize: 12 }}>({bucketOrders.length})</span>
                  </div>
                  <span style={{
                    color: bucketValue > 0 ? color : "#333",
                    fontWeight: 700,
                    fontSize: 13,
                  }}>
                    {bucketValue > 0 ? formatPrice(bucketValue) : "—"}
                  </span>
                </div>
                <div style={{ background: "#1a1a1a", borderRadius: 3, height: 4 }}>
                  <div style={{
                    background: color,
                    borderRadius: 3,
                    height: "100%",
                    width: bucketValue > 0 ? `${(bucketValue / maxValue) * 100}%` : "0%",
                    transition: "width 0.4s",
                    opacity: 0.7,
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
