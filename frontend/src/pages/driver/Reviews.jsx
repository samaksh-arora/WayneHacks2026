import { StarFilledIcon } from "../../components/shared/Icons";

// ── Mock data ────────────────────────────────────────────────────────
const MOCK_REVIEWS = [
  {
    id: 1,
    reviewer: "Sarah Johnson",
    rating: 5,
    comment: "Super fast and friendly! Will request again.",
    date: "2026-04-10",
  },
  {
    id: 2,
    reviewer: "Linda Park",
    rating: 4,
    comment: "Clothes came back perfectly clean and folded.",
    date: "2026-04-05",
  },
  {
    id: 3,
    reviewer: "Tom Chen",
    rating: 5,
    comment: "On time and professional. Great experience!",
    date: "2026-03-28",
  },
];

// ── Helpers ──────────────────────────────────────────────────────────

function formatDate(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ── Sub-components ───────────────────────────────────────────────────

function StarRow({ rating, max = 5, size = 14 }) {
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {Array.from({ length: max }, (_, i) => (
        <StarFilledIcon
          key={i}
          size={size}
          style={{ color: i < Math.round(rating) ? "#F59E0B" : "rgba(255,255,255,0.1)" }}
        />
      ))}
    </div>
  );
}

function RatingBar({ stars, count, total }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: "#888",
          width: 10,
          textAlign: "right",
        }}
      >
        {stars}
      </span>
      <div
        style={{
          flex: 1,
          height: 3,
          borderRadius: 100,
          background: "rgba(255,255,255,0.08)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: "#F59E0B",
            borderRadius: 100,
            transition: "width 0.6s ease",
          }}
        />
      </div>
    </div>
  );
}

function ReviewCard({ reviewer, rating, comment, date }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.04)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 18,
        padding: "18px 20px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: comment ? 10 : 0,
        }}
      >
        {/* Avatar + name */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 800,
              color: "#FFFFFF",
              flexShrink: 0,
              letterSpacing: "-0.3px",
            }}
          >
            {reviewer ? reviewer[0].toUpperCase() : "?"}
          </div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#FFFFFF", marginBottom: 3 }}>
              {reviewer}
            </p>
            <StarRow rating={rating} />
          </div>
        </div>

        {/* Date */}
        <p className="data-label" style={{ textTransform: "none", letterSpacing: 0, flexShrink: 0 }}>
          {formatDate(date)}
        </p>
      </div>

      {comment && (
        <p
          style={{
            fontSize: 14,
            color: "#AAAAAA",
            fontWeight: 400,
            lineHeight: 1.55,
            marginTop: 2,
            paddingLeft: 50,
          }}
        >
          "{comment}"
        </p>
      )}
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────

export default function DriverReviews() {
  const total = MOCK_REVIEWS.length;
  const avg = MOCK_REVIEWS.reduce((s, r) => s + r.rating, 0) / total;
  const countFor = (n) => MOCK_REVIEWS.filter((r) => r.rating === n).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* ── Page title ───────────────────────────────────────────── */}
      <div>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "-0.7px",
            margin: 0,
          }}
        >
          Your Reviews
        </h1>
        <p className="data-label" style={{ marginTop: 6 }}>
          Customer feedback
        </p>
      </div>

      {/* ── Rating summary card ───────────────────────────────────── */}
      <div
        style={{
          background: "rgba(255,255,255,0.04)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 20,
          padding: "24px 24px",
          display: "flex",
          alignItems: "center",
          gap: 28,
        }}
      >
        {/* Big rating number */}
        <div style={{ textAlign: "center", flexShrink: 0 }}>
          <p
            style={{
              fontSize: 56,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-3px",
              lineHeight: 1,
              margin: 0,
            }}
          >
            {avg.toFixed(1)}
          </p>
          <div style={{ marginTop: 8 }}>
            <StarRow rating={avg} size={16} />
          </div>
          <p className="data-label" style={{ marginTop: 8 }}>
            {total} reviews
          </p>
        </div>

        {/* Divider */}
        <div
          style={{
            width: 1,
            alignSelf: "stretch",
            background: "rgba(255,255,255,0.08)",
            flexShrink: 0,
          }}
        />

        {/* Rating bars */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>
          {[5, 4, 3, 2, 1].map((n) => (
            <RatingBar key={n} stars={n} count={countFor(n)} total={total} />
          ))}
        </div>
      </div>

      {/* ── Individual reviews ────────────────────────────────────── */}
      <div>
        <p className="data-label" style={{ marginBottom: 12, paddingLeft: 2 }}>
          Recent Reviews
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {MOCK_REVIEWS.map((r) => (
            <ReviewCard
              key={r.id}
              reviewer={r.reviewer}
              rating={r.rating}
              comment={r.comment}
              date={r.date}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
