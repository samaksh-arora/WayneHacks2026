/**
 * StatusBadge — works in both the driver (dark glass) and customer/admin (light) contexts.
 * Driver pages render on a #0A0A0A canvas so the badge uses semi-transparent colours
 * that read clearly against both dark and light backgrounds.
 */

const STATUS_META = {
  scheduled: {
    label: "Scheduled",
    color: "#60A5FA",
    bg: "rgba(96,165,250,0.12)",
    border: "rgba(96,165,250,0.22)",
  },
  picked_up: {
    label: "Picked Up",
    color: "#818CF8",
    bg: "rgba(129,140,248,0.12)",
    border: "rgba(129,140,248,0.22)",
  },
  at_laundromat: {
    label: "Cleaning",
    color: "#C084FC",
    bg: "rgba(192,132,252,0.12)",
    border: "rgba(192,132,252,0.22)",
  },
  out_for_delivery: {
    label: "Ready",
    color: "#FB923C",
    bg: "rgba(251,146,60,0.12)",
    border: "rgba(251,146,60,0.22)",
  },
  delivered: {
    label: "Delivered",
    color: "#34D399",
    bg: "rgba(52,211,153,0.12)",
    border: "rgba(52,211,153,0.22)",
  },
  cancelled: {
    label: "Cancelled",
    color: "#F87171",
    bg: "rgba(248,113,113,0.12)",
    border: "rgba(248,113,113,0.22)",
  },
};

const FALLBACK = {
  label: "Unknown",
  color: "#888888",
  bg: "rgba(136,136,136,0.1)",
  border: "rgba(136,136,136,0.18)",
};

export default function StatusBadge({ status }) {
  const { label, color, bg, border } = STATUS_META[status] ?? FALLBACK;

  return (
    <span
      style={{
        display: "inline-block",
        fontSize: 11,
        fontWeight: 700,
        color,
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 100,
        padding: "4px 10px",
        letterSpacing: "0.04em",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}
