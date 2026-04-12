import StarRating from "./StarRating";

function formatDate(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleDateString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function ReviewCard({ reviewer, rating, comment, date }) {
  return (
    <div className="card-bordered p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-gray-900 dark:text-gray-100">{reviewer}</span>
        <StarRating rating={rating} />
      </div>
      {comment && (
        <p className="text-sm text-gray-600 dark:text-gray-400">{comment}</p>
      )}
      <p className="text-xs text-gray-400 dark:text-gray-600">{formatDate(date)}</p>
    </div>
  );
}
