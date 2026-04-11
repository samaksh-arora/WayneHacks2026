import { useState } from "react";
import { calculatePrice, getTierName } from "../../utils/pricing";
import { formatPrice, formatOrderId } from "../../utils/orderHelpers";

export default function OrderQueueCard({ order, onAccept }) {
  const [weight, setWeight] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const weightNum = parseFloat(weight);
  const valid = !isNaN(weightNum) && weightNum > 0;
  const price = valid && order?.tier ? calculatePrice(weightNum, order.tier) : null;

  async function handleAccept() {
    if (!valid || submitting) return;
    setSubmitting(true);
    try {
      await onAccept?.(order.id, weightNum);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{
      background: "#1c1c1c",
      border: "1px solid #2a2a2a",
      borderRadius: 12,
      padding: "24px 20px",
      display: "flex",
      flexDirection: "column",
      gap: 16,
    }}>
      {/* Order ID */}
      <span style={{
        color: "#555",
        fontSize: 13,
        fontFamily: "monospace",
        letterSpacing: 1,
      }}>
        {formatOrderId(order?.id)}
      </span>

      {/* Customer name + address — large for quick glancing */}
      <div>
        <h2 style={{
          color: "#f0f0f0",
          fontSize: 26,
          fontWeight: 700,
          margin: 0,
          lineHeight: 1.2,
        }}>
          {order?.customer_name ?? "Customer"}
        </h2>
        <p style={{
          color: "#aaa",
          fontSize: 18,
          margin: "6px 0 0",
          lineHeight: 1.4,
        }}>
          {order?.pickup_address ?? "—"}
        </p>
      </div>

      {/* Service tier badge */}
      <span style={{
        alignSelf: "flex-start",
        background: "#242424",
        color: "#9ca3af",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 2,
        padding: "4px 10px",
        borderRadius: 6,
        textTransform: "uppercase",
      }}>
        {getTierName(order?.tier ?? "standard")} Plan
      </span>

      {/* Weight entry — the core interaction for this card */}
      <div style={{ marginTop: 4 }}>
        <label style={{
          display: "block",
          color: "#555",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2,
          textTransform: "uppercase",
          marginBottom: 10,
        }}>
          Weigh the Bag
        </label>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={weight}
            onChange={e => setWeight(e.target.value)}
            placeholder="0.0"
            style={{
              flex: 1,
              background: "#111",
              border: `2px solid ${valid ? "#2563eb" : "#2e2e2e"}`,
              borderRadius: 8,
              color: "#f0f0f0",
              fontSize: 34,
              fontWeight: 700,
              padding: "12px 16px",
              outline: "none",
              textAlign: "right",
              transition: "border-color 0.15s",
              // Remove number input spinners
              MozAppearance: "textfield",
            }}
          />
          <span style={{ color: "#666", fontSize: 22, fontWeight: 600, minWidth: 32 }}>lbs</span>
        </div>

        {/* Live price preview */}
        {price != null && (
          <p style={{
            color: "#4ade80",
            fontSize: 22,
            fontWeight: 700,
            margin: "10px 0 0",
            textAlign: "right",
          }}>
            {formatPrice(price)}
          </p>
        )}
      </div>

      {/* Accept button */}
      <button
        onClick={handleAccept}
        disabled={!valid || submitting}
        style={{
          marginTop: 4,
          background: valid && !submitting ? "#2563eb" : "#161625",
          color: "#fff",
          border: "none",
          borderRadius: 10,
          padding: "16px 0",
          fontSize: 17,
          fontWeight: 700,
          cursor: valid && !submitting ? "pointer" : "not-allowed",
          opacity: valid && !submitting ? 1 : 0.45,
          transition: "background 0.15s, opacity 0.15s",
          letterSpacing: 0.5,
        }}
      >
        {submitting ? "Accepting…" : "Accept Order"}
      </button>
    </div>
  );
}
