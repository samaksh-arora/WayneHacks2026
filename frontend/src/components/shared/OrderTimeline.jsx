import { ORDER_STATUSES } from "../../utils/orderHelpers";

const STATUS_COLOR = {
  scheduled:        "#3b82f6",
  picked_up:        "#818cf8",
  at_laundromat:    "#a78bfa",
  out_for_delivery: "#f59e0b",
  delivered:        "#4ade80",
};

function formatTime(ts) {
  if (!ts) return null;
  return new Date(ts).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrderTimeline({ history = [], currentStatus }) {
  const isCancelled = currentStatus === "cancelled";

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {ORDER_STATUSES.map((step, i) => {
        const entry = history.find(h => h.status === step.key);
        const isDone = entry != null;
        const isCurrent = step.key === currentStatus;
        const isPending = !isDone && !isCurrent;
        const isLast = i === ORDER_STATUSES.length - 1;
        const color = isDone || isCurrent ? (STATUS_COLOR[step.key] ?? "#4ade80") : "#2a2a2a";

        return (
          <div key={step.key} style={{ display: "flex", gap: 16 }}>
            {/* Left column: dot + connector line */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flexShrink: 0,
              width: 20,
            }}>
              <div style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: isCurrent ? color : (isDone ? color : "#1e1e1e"),
                border: `2px solid ${color}`,
                flexShrink: 0,
                marginTop: 3,
                boxShadow: isCurrent ? `0 0 0 3px ${color}22` : "none",
              }} />
              {!isLast && (
                <div style={{
                  flex: 1,
                  width: 2,
                  background: isDone ? color : "#1e1e1e",
                  minHeight: 28,
                  marginTop: 2,
                  opacity: isDone ? 0.4 : 1,
                }} />
              )}
            </div>

            {/* Right column: text */}
            <div style={{
              paddingBottom: isLast ? 0 : 24,
              flex: 1,
            }}>
              <p style={{
                color: isPending ? "#2a2a2a" : (isCurrent ? "#f0f0f0" : "#888"),
                fontSize: 14,
                fontWeight: isCurrent ? 700 : 500,
                margin: 0,
                lineHeight: 1.3,
              }}>
                {step.label}
              </p>
              {entry?.created_at && (
                <p style={{
                  color: "#444",
                  fontSize: 11,
                  margin: "3px 0 0",
                }}>
                  {formatTime(entry.created_at)}
                </p>
              )}
              {isCurrent && !entry && (
                <p style={{ color: "#444", fontSize: 11, margin: "3px 0 0" }}>
                  In progress
                </p>
              )}
            </div>
          </div>
        );
      })}

      {/* Cancelled state appended at the bottom */}
      {isCancelled && (
        <div style={{ display: "flex", gap: 16, marginTop: 4 }}>
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            flexShrink: 0,
            width: 20,
          }}>
            <div style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#1e1010",
              border: "2px solid #f87171",
              flexShrink: 0,
              marginTop: 3,
            }} />
          </div>
          <div>
            <p style={{ color: "#f87171", fontSize: 14, fontWeight: 700, margin: 0 }}>
              Cancelled
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
