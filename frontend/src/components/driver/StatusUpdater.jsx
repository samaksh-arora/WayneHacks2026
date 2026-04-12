import { useState } from "react";
import { getNextStatus } from "../../utils/orderHelpers";
import { TruckIcon, CheckCircleIcon } from "../shared/Icons";

// ── Per-status config ─────────────────────────────────────────────
// Each status maps to: button label, icon, and its Uber-style color.

const STATUS_CONFIG = {
  scheduled: {
    label: "Confirm Pickup",
    Icon: TruckIcon,
    bg: "#276EF1",
    shadow: "rgba(39,110,241,0.40)",
    hoverBg: "#1F5FD9",
  },
  picked_up: {
    label: "Drop at Laundromat",
    Icon: LaundryIcon,
    bg: "#7C3AED",
    shadow: "rgba(124,58,237,0.40)",
    hoverBg: "#6D28D9",
  },
  at_laundromat: {
    label: "Mark as Ready",
    Icon: SparkIcon,
    bg: "#276EF1",
    shadow: "rgba(39,110,241,0.40)",
    hoverBg: "#1F5FD9",
  },
  out_for_delivery: {
    label: "Mark as Delivered",
    Icon: TruckIcon,
    bg: "#05A357",
    shadow: "rgba(5,163,87,0.40)",
    hoverBg: "#048A4A",
  },
};

// ── Component ─────────────────────────────────────────────────────

export default function StatusUpdater({ order, onUpdateStatus }) {
  const [updating, setUpdating] = useState(false);

  const current = order?.status ?? "scheduled";
  const next = getNextStatus(current);
  const isDone = !next;
  const cfg = STATUS_CONFIG[current];

  async function handlePress() {
    if (isDone || updating || !cfg) return;
    setUpdating(true);
    try {
      await onUpdateStatus?.(order.id, next);
    } finally {
      setUpdating(false);
    }
  }

  // ── Completed state ─────────────────────────────────────────────
  if (isDone) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          height: 60,
          borderRadius: 18,
          background: "rgba(5,163,87,0.08)",
          border: "1px solid rgba(5,163,87,0.2)",
        }}
      >
        <CheckCircleIcon size={20} style={{ color: "#05A357" }} />
        <span
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: "#05A357",
            letterSpacing: "-0.1px",
          }}
        >
          Order Complete
        </span>
      </div>
    );
  }

  const { label, Icon, bg, shadow, hoverBg } = cfg;

  // ── Active CTA ──────────────────────────────────────────────────
  return (
    <button
      onClick={handlePress}
      disabled={updating}
      style={{
        width: "100%",
        height: 60,
        borderRadius: 18,
        border: "none",
        cursor: updating ? "not-allowed" : "pointer",
        background: updating ? "rgba(255,255,255,0.06)" : bg,
        color: updating ? "#555" : "#FFFFFF",
        fontSize: 17,
        fontWeight: 800,
        letterSpacing: "-0.2px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        boxShadow: updating ? "none" : `0 8px 28px ${shadow}`,
        transition: "background 0.15s, transform 0.1s, box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        if (!updating) e.currentTarget.style.background = hoverBg;
      }}
      onMouseLeave={(e) => {
        if (!updating) e.currentTarget.style.background = bg;
      }}
      onMouseDown={(e) => {
        if (!updating) e.currentTarget.style.transform = "scale(0.98)";
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      {updating ? (
        <>
          <Spinner />
          Updating…
        </>
      ) : (
        <>
          <Icon size={20} style={{ opacity: 0.9 }} />
          {label}
        </>
      )}
    </button>
  );
}

// ── Inline icon helpers ───────────────────────────────────────────

function Spinner() {
  return (
    <span
      style={{
        width: 18,
        height: 18,
        borderRadius: "50%",
        border: "2px solid rgba(255,255,255,0.2)",
        borderTopColor: "#FFFFFF",
        display: "inline-block",
        animation: "spin 0.7s linear infinite",
      }}
    />
  );
}

function LaundryIcon({ size = 20, style = {} }) {
  // Washing machine / laundromat icon
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="3" />
      <circle cx="12" cy="13" r="4" />
      <line x1="6" y1="6" x2="6.01" y2="6" strokeWidth={3} />
      <line x1="10" y1="6" x2="14" y2="6" />
    </svg>
  );
}

function SparkIcon({ size = 20, style = {} }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
      <path d="M19 13l.75 2.25L22 16l-2.25.75L19 19l-.75-2.25L16 16l2.25-.75L19 13z" />
    </svg>
  );
}

// Inject spin keyframe once
const _style = document.createElement("style");
_style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
if (typeof document !== "undefined" && !document.head.querySelector("[data-spin]")) {
  _style.setAttribute("data-spin", "");
  document.head.appendChild(_style);
}
