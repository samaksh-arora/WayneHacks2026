import { formatPrice } from "../../utils/orderHelpers";

// Groups orders by day (last N days) and returns bar data
function buildDailyBars(orders, days = 7) {
  const bars = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const dayEnd = dayStart + 86400000;

    const dayOrders = orders.filter(o => {
      const t = new Date(o.created_at).getTime();
      return t >= dayStart && t < dayEnd;
    });

    const revenue = dayOrders
      .filter(o => o.status === "delivered" && o.total_cents != null)
      .reduce((sum, o) => sum + o.total_cents, 0);

    bars.push({ label, revenue, count: dayOrders.length });
  }

  return bars;
}

export default function RevenueChart({ orders }) {
  const bars = buildDailyBars(orders ?? [], 7);
  const maxRevenue = Math.max(...bars.map(b => b.revenue), 1);

  return (
    <div>
      <div style={{
        display: "flex",
        alignItems: "flex-end",
        gap: 8,
        height: 120,
        marginTop: 24,
        padding: "0 0 8px",
        borderBottom: "1px solid #1e1e1e",
      }}>
        {bars.map((bar, i) => {
          const heightPct = bar.revenue > 0 ? (bar.revenue / maxRevenue) * 100 : 0;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                height: "100%",
                gap: 4,
                position: "relative",
              }}
            >
              {bar.revenue > 0 && (
                <span style={{
                  position: "absolute",
                  top: -18,
                  color: "#4ade80",
                  fontSize: 10,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}>
                  {formatPrice(bar.revenue)}
                </span>
              )}
              <div style={{
                width: "100%",
                height: `${Math.max(heightPct, bar.count > 0 ? 4 : 0)}%`,
                background: bar.revenue > 0
                  ? "linear-gradient(to top, #16a34a, #4ade80)"
                  : (bar.count > 0 ? "#1e3a1e" : "#161616"),
                borderRadius: "4px 4px 0 0",
                minHeight: bar.count > 0 ? 4 : 0,
                transition: "height 0.3s",
              }} />
            </div>
          );
        })}
      </div>

      {/* X-axis labels */}
      <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
        {bars.map((bar, i) => (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <span style={{ color: "#444", fontSize: 10 }}>{bar.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
