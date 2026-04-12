import { useState } from "react";
import { calculatePrice } from "../../utils/pricing";
import { formatPrice } from "../../utils/orderHelpers";
import {
  MapPinIcon,
  ClockIcon,
  ZapIcon,
  WeightIcon,
  DollarSignIcon,
  FileTextIcon,
} from "../shared/Icons";

// ── Helpers ──────────────────────────────────────────────────────────

function formatPickupTime(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return isToday
    ? `Today at ${time}`
    : `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} at ${time}`;
}

// ── Design tokens (local) ────────────────────────────────────────────
const GLASS = {
  background: "rgba(255,255,255,0.04)",
  backdropFilter: "blur(20px)",
  WebkitBackdropFilter: "blur(20px)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 20,
};

const SECTION_BG = {
  background: "rgba(255,255,255,0.03)",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: 14,
  padding: "14px 16px",
};

// ── Component ────────────────────────────────────────────────────────

export default function OrderQueueCard({ order, onAccept }) {
  const [weight, setWeight] = useState(
    order?.weight_lbs ? String(order.weight_lbs) : ""
  );
  const [submitting, setSubmitting] = useState(false);

  const weightNum = parseFloat(weight);
  const valid = !isNaN(weightNum) && weightNum > 0;
  const price =
    valid && order?.tier
      ? calculatePrice(weightNum, order.tier, order.is_rush ?? false)
      : null;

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
    <div style={GLASS}>
      {/* ── Rush banner ──────────────────────────────────────────── */}
      {order?.is_rush && (
        <div
          style={{
            background: "linear-gradient(90deg, #FF6D00 0%, #FF8C00 100%)",
            borderRadius: "19px 19px 0 0",
            padding: "8px 16px",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <ZapIcon size={12} style={{ color: "#fff" }} />
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: "#fff",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            Rush Order
          </span>
        </div>
      )}

      <div style={{ padding: "20px 20px 20px" }}>
        {/* ── Customer info ─────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <p
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "#FFFFFF",
                letterSpacing: "-0.3px",
                marginBottom: 8,
              }}
            >
              {order?.customer_name ?? "Customer"}
            </p>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                color: "#888",
                marginBottom: 5,
              }}
            >
              <MapPinIcon size={13} style={{ flexShrink: 0 }} />
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {order?.pickup_address ?? "—"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                color: "#555",
              }}
            >
              <ClockIcon size={13} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 13, fontWeight: 500 }}>
                {formatPickupTime(order?.pickup_time)}
              </span>
            </div>
          </div>

          {/* Tier badge */}
          {order?.tier && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "4px 10px",
                borderRadius: 100,
                flexShrink: 0,
                ...(order.tier === "premium"
                  ? {
                      color: "#C084FC",
                      background: "rgba(192,132,252,0.1)",
                      border: "1px solid rgba(192,132,252,0.2)",
                    }
                  : {
                      color: "#60A5FA",
                      background: "rgba(96,165,250,0.1)",
                      border: "1px solid rgba(96,165,250,0.2)",
                    }),
              }}
            >
              {order.tier === "premium" ? "Premium" : "Standard"}
            </span>
          )}
        </div>

        {/* ── Special instructions ──────────────────────────────── */}
        {order?.special_instructions && (
          <div
            style={{
              ...SECTION_BG,
              background: "rgba(255,160,0,0.06)",
              border: "1px solid rgba(255,160,0,0.14)",
              marginBottom: 14,
              display: "flex",
              gap: 10,
              alignItems: "flex-start",
            }}
          >
            <FileTextIcon size={14} style={{ color: "#F59E0B", flexShrink: 0, marginTop: 1 }} />
            <div>
              <p
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#F59E0B",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: 3,
                }}
              >
                Special Instructions
              </p>
              <p style={{ fontSize: 13, color: "#D97706", fontStyle: "italic", fontWeight: 500 }}>
                "{order.special_instructions}"
              </p>
            </div>
          </div>
        )}

        {/* ── Weight entry ──────────────────────────────────────── */}
        <div style={{ ...SECTION_BG, marginBottom: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <WeightIcon size={14} style={{ color: "#888" }} />
            <span className="data-label">Weigh the bag</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="0.0"
              style={{
                flex: 1,
                background: "rgba(255,255,255,0.06)",
                border: weight
                  ? "1px solid rgba(255,255,255,0.16)"
                  : "1px solid rgba(255,255,255,0.07)",
                borderRadius: 12,
                padding: "10px 14px",
                fontSize: 32,
                fontWeight: 800,
                color: "#FFFFFF",
                textAlign: "right",
                outline: "none",
                letterSpacing: "-1px",
                fontFamily: "inherit",
                caretColor: "#276EF1",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = "rgba(39,110,241,0.6)")
              }
              onBlur={(e) =>
                (e.currentTarget.style.borderColor = weight
                  ? "rgba(255,255,255,0.16)"
                  : "rgba(255,255,255,0.07)")
              }
            />
            <span
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: "#555",
                userSelect: "none",
              }}
            >
              lbs
            </span>
          </div>

          {/* Earnings preview */}
          {price != null && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 14,
                paddingTop: 12,
                borderTop: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <DollarSignIcon size={13} style={{ color: "#888" }} />
                <span className="data-label">Your earnings</span>
              </div>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#05A357",
                  letterSpacing: "-0.4px",
                }}
              >
                {formatPrice(price)}
              </span>
            </div>
          )}
        </div>

        {/* ── CTA ──────────────────────────────────────────────── */}
        <button
          onClick={handleAccept}
          disabled={!valid || submitting}
          className={valid && !submitting ? "driver-cta-white" : "driver-cta-white"}
          style={
            !(valid && !submitting)
              ? {
                  background: "rgba(255,255,255,0.05)",
                  color: "#444",
                  cursor: "not-allowed",
                  height: 56,
                  width: "100%",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 16,
                  fontSize: 15,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }
              : undefined
          }
        >
          {submitting
            ? "Accepting…"
            : valid
            ? "Accept Order"
            : "Enter weight to continue"}
        </button>
      </div>
    </div>
  );
}
