export default function StarRating({ rating, max = 5, size = "md" }) {
  const sizeClass = size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-base";
  return (
    <div className={`flex gap-0.5 ${sizeClass}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < Math.round(rating) ? "text-yellow-400" : "text-gray-200 dark:text-gray-700"}>
          ★
        </span>
      ))}
    </div>
  );
}

export function StarRatingInput({ value, onChange, max = 5 }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          className={`text-3xl transition-transform hover:scale-110 active:scale-95
            ${i < value ? "text-yellow-400" : "text-gray-200 dark:text-gray-700"}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
