import { useOrders } from "../../hooks/useOrders";
import OrderQueueCard from "../../components/driver/OrderQueueCard";
import { calculatePrice } from "../../utils/pricing";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { useNavigate } from "react-router-dom";
import { InboxIcon } from "../../components/shared/Icons";

export default function OrderQueue() {
  const { orders, loading, acceptOrder } = useOrders();
  const navigate = useNavigate();

  const queue = orders.filter((o) => o.status === "scheduled" && !o.driver_id);

  async function handleAccept(orderId, weightNum) {
    const order = orders.find((o) => o.id === orderId);
    const priceCents = calculatePrice(
      weightNum,
      order?.tier ?? "standard",
      order?.is_rush ?? false
    );
    await acceptOrder(orderId, priceCents);
    navigate(`/driver/order/${orderId}`);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* ── Header ───────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-0.7px",
              margin: 0,
            }}
          >
            Order Queue
          </h1>
          <p className="data-label" style={{ marginTop: 6 }}>
            {queue.length > 0
              ? `${queue.length} pickup${queue.length !== 1 ? "s" : ""} available`
              : "No orders available"}
          </p>
        </div>

        {queue.length > 0 && (
          <div
            style={{
              background: "#276EF1",
              borderRadius: 100,
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 900,
              color: "#fff",
              flexShrink: 0,
              boxShadow: "0 4px 14px rgba(39,110,241,0.4)",
            }}
          >
            {queue.length}
          </div>
        )}
      </div>

      {/* ── Queue list / empty state ─────────────────────────────── */}
      {queue.length === 0 ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "72px 0",
            gap: 14,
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
            }}
          >
            <InboxIcon size={32} style={{ color: "#444" }} />
          </div>
          <p
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: "-0.3px",
            }}
          >
            No orders yet
          </p>
          <p
            style={{
              fontSize: 14,
              color: "#555",
              fontWeight: 500,
              textAlign: "center",
              maxWidth: 260,
              lineHeight: 1.55,
            }}
          >
            New pickup requests will appear here when customers schedule laundry.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {queue.map((order) => (
            <OrderQueueCard key={order.id} order={order} onAccept={handleAccept} />
          ))}
        </div>
      )}
    </div>
  );
}
