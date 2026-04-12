import { StarFilledIcon } from "./Icons";

/**
 * StarRating — read-only star display using SVG stars (no emoji ★).
 * Renders correctly on both dark (driver) and light (customer) backgrounds.
 */
export default function StarRating({ rating, max = 5, size = "md" }) {
  const px = size === "lg" ? 22 : size === "sm" ? 12 : 15;

  return (
    <div style={{ display: "flex", gap: 3 }}>
      {Array.from({ length: max }, (_, i) => (
        <StarFilledIcon
          key={i}
          size={px}
          style={{
            color: i < Math.round(rating) ? "#F59E0B" : "rgba(255,255,255,0.12)",
          }}
        />
      ))}
    </div>
  );
}

/**
 * StarRatingInput — interactive star picker.
 */
export function StarRatingInput({ value, onChange, max = 5 }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {Array.from({ length: max }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 2,
            transition: "transform 0.15s",
            color: i < value ? "#F59E0B" : "rgba(255,255,255,0.15)",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.15)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          <StarFilledIcon size={28} />
        </button>
      ))}
    </div>
  );
}
