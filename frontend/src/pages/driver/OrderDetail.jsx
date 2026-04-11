import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import StatusUpdater from "../../components/driver/StatusUpdater";
import QRScanner from "../../components/driver/QRScanner";
import { formatOrderId, formatPrice } from "../../utils/orderHelpers";

export default function DriverOrderDetail() {
  const { orderId } = useParams();
  const { orders, loading, updateOrderStatus } = useOrders();
  const [scannerOpen, setScannerOpen] = useState(false);
  const navigate = useNavigate();

  const order = orders.find(o => o.id === orderId);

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

  if (!order) {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        gap: 16,
        padding: 32,
      }}>
        <p style={{ color: "#555", fontSize: 16, textAlign: "center", margin: 0 }}>
          Order not found.
        </p>
        <button
          onClick={() => navigate("/driver/queue")}
          style={{
            background: "#1c1c1c",
            color: "#888",
            border: "1px solid #2a2a2a",
            borderRadius: 8,
            padding: "12px 24px",
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          Back to Queue
        </button>
      </div>
    );
  }

  async function handleStatusUpdate(id, status) {
    await updateOrderStatus(id, status);
  }

  if (scannerOpen) {
    return (
      <QRScanner
        onMatch={() => setScannerOpen(false)}
        onCancel={() => setScannerOpen(false)}
      />
    );
  }

  return (
    <div style={{
      maxWidth: 520,
      margin: "0 auto",
      padding: "24px 16px 48px",
      display: "flex",
      flexDirection: "column",
      gap: 24,
    }}>
      <div>
        <button
          onClick={() => navigate("/driver/queue")}
          style={{
            background: "none",
            border: "none",
            color: "#555",
            fontSize: 14,
            cursor: "pointer",
            padding: "0 0 16px",
            letterSpacing: 0.5,
          }}
        >
          ← Back to Queue
        </button>
        <span style={{
          display: "block",
          color: "#444",
          fontSize: 12,
          fontFamily: "monospace",
          letterSpacing: 1,
          marginBottom: 6,
        }}>
          {formatOrderId(order.id)}
        </span>
        <h1 style={{ color: "#f0f0f0", fontSize: 26, fontWeight: 800, margin: 0 }}>
          Order Detail
        </h1>
      </div>

      <div style={{
        background: "#1c1c1c",
        border: "1px solid #2a2a2a",
        borderRadius: 12,
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}>
        <InfoRow label="Pickup" value={order.pickup_address} />
        <InfoRow label="Delivery" value={order.delivery_address} />
        {order.total_cents != null && (
          <InfoRow label="Total" value={formatPrice(order.total_cents)} highlight />
        )}
        {order.special_instructions && (
          <InfoRow label="Notes" value={order.special_instructions} />
        )}
      </div>

      <StatusUpdater order={order} onUpdateStatus={handleStatusUpdate} />

      {order.status === "scheduled" && (
        <button
          onClick={() => setScannerOpen(true)}
          style={{
            background: "#0d0d0d",
            color: "#555",
            border: "1px solid #1e1e1e",
            borderRadius: 10,
            padding: "16px 0",
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
            letterSpacing: 0.5,
          }}
        >
          Scan Customer QR Code
        </button>
      )}
    </div>
  );
}

function InfoRow({ label, value, highlight }) {
  return (
    <div>
      <span style={{
        display: "block",
        color: "#555",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 2,
        textTransform: "uppercase",
        marginBottom: 4,
      }}>
        {label}
      </span>
      <span style={{
        color: highlight ? "#4ade80" : "#ccc",
        fontSize: 16,
        fontWeight: highlight ? 700 : 400,
        lineHeight: 1.4,
      }}>
        {value}
      </span>
    </div>
  );
}
