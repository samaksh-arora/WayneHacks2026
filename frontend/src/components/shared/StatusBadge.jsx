const STATUS_COLORS = {
  scheduled:        { bg: "#1a2340", text: "#3b82f6" },
  picked_up:        { bg: "#1a1a40", text: "#818cf8" },
  at_laundromat:    { bg: "#1e1040", text: "#a78bfa" },
  out_for_delivery: { bg: "#2a1a00", text: "#f59e0b" },
  delivered:        { bg: "#0d2010", text: "#4ade80" },
  cancelled:        { bg: "#1e1010", text: "#f87171" },
};

const STATUS_LABELS = {
  scheduled:        "Scheduled",
  picked_up:        "Picked Up",
  at_laundromat:    "At Laundromat",
  out_for_delivery: "Out for Delivery",
  delivered:        "Delivered",
  cancelled:        "Cancelled",
};

export default function StatusBadge({ status }) {
  const colors = STATUS_COLORS[status] ?? { bg: "#1a1a1a", text: "#888" };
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
      display: "inline-block",
    }}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
