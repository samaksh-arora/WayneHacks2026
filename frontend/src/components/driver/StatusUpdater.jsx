import { useState } from "react";
import { ORDER_STATUSES, getNextStatus } from "../../utils/orderHelpers";

// Color for the big button keyed by the status we're advancing TO.
// Each color gives the driver an instant visual cue for where they are in the flow.
const NEXT_STATUS_COLOR = {
  picked_up:        "#2563eb", // blue  — just grabbed the bag
  at_laundromat:    "#7c3aed", // purple — dropping at laundromat
  out_for_delivery: "#d97706", // amber  — heading back to customer
  delivered:        "#059669", // green  — done
};

const BUTTON_LABEL = {
  scheduled:        "Confirm Pickup",
  picked_up:        "Drop at Laundromat",
  at_laundromat:    "Out for Delivery",
  out_for_delivery: "Mark Delivered",
  delivered:        "Order Complete",
};

export default function StatusUpdater({ order, onUpdateStatus }) {
  const [updating, setUpdating] = useState(false);

  const current = order?.status ?? "scheduled";
  const next = getNextStatus(current);
  const isDone = !next;

  const currentStatusObj = ORDER_STATUSES.find(s => s.key === current);
  const buttonColor = isDone ? "#1a1a1a" : (NEXT_STATUS_COLOR[next] ?? "#2563eb");
  const label = BUTTON_LABEL[current] ?? "Update Status";

  async function handlePress() {
    if (isDone || updating) return;
    setUpdating(true);
    try {
      await onUpdateStatus?.(order.id, next);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: 14,
    }}>
      {/* Current status indicator */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 9,
          height: 9,
          borderRadius: "50%",
          background: isDone ? "#059669" : "#3b3b3b",
          flexShrink: 0,
        }} />
        <span style={{
          color: "#666",
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 2,
          textTransform: "uppercase",
        }}>
          {currentStatusObj?.label ?? current}
        </span>
      </div>

      {/* The big tap target — filling the full width, tall enough to hit easily */}
      <button
        onClick={handlePress}
        disabled={isDone || updating}
        style={{
          width: "100%",
          padding: "30px 20px",
          background: buttonColor,
          color: isDone ? "#3a3a3a" : "#fff",
          border: "none",
          borderRadius: 14,
          fontSize: 24,
          fontWeight: 800,
          cursor: isDone ? "default" : "pointer",
          letterSpacing: 0.2,
          lineHeight: 1.25,
          textAlign: "center",
          transform: updating ? "scale(0.97)" : "scale(1)",
          transition: "transform 0.1s, background 0.2s",
          boxShadow: isDone ? "none" : `0 6px 28px ${buttonColor}66`,
        }}
      >
        {updating ? "Updating…" : label}
      </button>
    </div>
  );
}
