import { formatOrderId, formatPrice } from "../../utils/orderHelpers";

const STATUS_COLOR = {
  scheduled:        { bg: "#1a2340", text: "#3b82f6" },
  picked_up:        { bg: "#1a1a40", text: "#818cf8" },
  at_laundromat:    { bg: "#1e1040", text: "#a78bfa" },
  out_for_delivery: { bg: "#2a1a00", text: "#f59e0b" },
  delivered:        { bg: "#0d2010", text: "#4ade80" },
  cancelled:        { bg: "#1e1010", text: "#f87171" },
};

const STATUS_LABEL = {
  scheduled:        "Scheduled",
  picked_up:        "Picked Up",
  at_laundromat:    "At Laundromat",
  out_for_delivery: "Out for Delivery",
  delivered:        "Delivered",
  cancelled:        "Cancelled",
};

function StatusBadge({ status }) {
  const colors = STATUS_COLOR[status] ?? { bg: "#1a1a1a", text: "#888" };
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
      whiteSpace: "nowrap",
    }}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

function formatDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrdersTable({ orders }) {
  if (!orders || orders.length === 0) {
    return (
      <div style={{
        textAlign: "center",
        padding: "48px 0",
        color: "#333",
      }}>
        <p style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "#3a3a3a" }}>
          No orders
        </p>
      </div>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{
        width: "100%",
        borderCollapse: "collapse",
        fontSize: 13,
      }}>
        <thead>
          <tr>
            {["Order", "Status", "Pickup Address", "Date", "Total"].map(h => (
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
          {orders.map((order, i) => (
            <tr
              key={order.id}
              style={{
                background: i % 2 === 0 ? "transparent" : "#0f0f0f",
              }}
            >
              <td style={{ padding: "12px 14px", color: "#888", fontFamily: "monospace", whiteSpace: "nowrap" }}>
                {formatOrderId(order.id)}
              </td>
              <td style={{ padding: "12px 14px" }}>
                <StatusBadge status={order.status} />
              </td>
              <td style={{
                padding: "12px 14px",
                color: "#ccc",
                maxWidth: 220,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
                {order.pickup_address ?? "—"}
              </td>
              <td style={{ padding: "12px 14px", color: "#555", whiteSpace: "nowrap" }}>
                {formatDate(order.created_at)}
              </td>
              <td style={{
                padding: "12px 14px",
                color: order.total_cents != null ? "#4ade80" : "#333",
                fontWeight: order.total_cents != null ? 700 : 400,
                whiteSpace: "nowrap",
              }}>
                {order.total_cents != null ? formatPrice(order.total_cents) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
