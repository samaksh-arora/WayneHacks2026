import { useState } from "react";
import { useOrders } from "../../hooks/useOrders";
import OrdersTable from "../../components/admin/OrdersTable";

const FILTERS = [
  { key: "all",              label: "All" },
  { key: "scheduled",        label: "Scheduled" },
  { key: "picked_up",        label: "Picked Up" },
  { key: "at_laundromat",    label: "At Laundromat" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered",        label: "Delivered" },
  { key: "cancelled",        label: "Cancelled" },
];

export default function AdminOrders() {
  const { orders, loading } = useOrders();
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all"
    ? orders
    : orders.filter(o => o.status === filter);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 20px 48px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ color: "#f0f0f0", fontSize: 28, fontWeight: 800, margin: 0 }}>
          Orders
        </h1>
        <p style={{ color: "#555", fontSize: 14, margin: "6px 0 0" }}>
          {loading ? "Loading…" : `${filtered.length} order${filtered.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 20 }}>
        {FILTERS.map(f => (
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
            {f.key !== "all" && (
              <span style={{ color: "#444", marginLeft: 6, fontSize: 12 }}>
                {orders.filter(o => o.status === f.key).length}
              </span>
            )}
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
        ) : (
          <OrdersTable orders={filtered} />
        )}
      </div>
    </div>
  );
}
