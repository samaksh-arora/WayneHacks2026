export default function StatsCard({ label, value, sub, color }) {
  return (
    <div style={{
      background: "#1c1c1c",
      border: "1px solid #2a2a2a",
      borderRadius: 10,
      padding: "20px",
    }}>
      <p style={{
        color: "#555",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 2,
        textTransform: "uppercase",
        margin: "0 0 10px",
      }}>
        {label}
      </p>
      <p style={{
        color: color ?? "#f0f0f0",
        fontSize: 28,
        fontWeight: 800,
        margin: 0,
        lineHeight: 1,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}>
        {value ?? "—"}
      </p>
      {sub && (
        <p style={{ color: "#444", fontSize: 12, margin: "6px 0 0" }}>
          {sub}
        </p>
      )}
    </div>
  );
}
