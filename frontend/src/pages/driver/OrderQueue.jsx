import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import OrderQueueCard from "../../components/driver/OrderQueueCard";
import { calculatePrice } from "../../utils/pricing";

export default function OrderQueue() {
  const { orders, loading, acceptOrder } = useOrders();
  const navigate = useNavigate();

  // Only show unassigned scheduled orders
  const queue = orders.filter(o => o.status === "scheduled" && !o.driver_id);

  async function handleAccept(orderId, weightNum) {
    const order = orders.find(o => o.id === orderId);
    const priceCents = calculatePrice(weightNum, order?.tier ?? "standard", order?.is_rush ?? false);
    await acceptOrder(orderId, priceCents);
    navigate(`/driver/order/${orderId}`);
  }

  if (loading) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        color: "#555",
        fontSize: 13,
        letterSpacing: 2,
        textTransform: "uppercase",
      }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: 520,
      margin: "0 auto",
      padding: "24px 16px 48px",
    }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          color: "#f0f0f0",
          fontSize: 28,
          fontWeight: 800,
          margin: 0,
        }}>
          Available Orders
        </h1>
        {queue.length > 0 && (
          <p style={{ color: "#555", fontSize: 14, margin: "6px 0 0" }}>
            {queue.length} order{queue.length !== 1 ? "s" : ""} waiting
          </p>
        )}
      </div>

      {queue.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: "72px 0",
          color: "#2a2a2a",
        }}>
          <p style={{ fontSize: 20, fontWeight: 700, margin: 0, color: "#3a3a3a" }}>
            No orders right now
          </p>
          <p style={{ fontSize: 14, margin: "8px 0 0", color: "#333" }}>
            Check back soon
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {queue.map(order => (
            <OrderQueueCard key={order.id} order={order} onAccept={handleAccept} />
          ))}
        </div>
      )}
    </div>
  );
}
