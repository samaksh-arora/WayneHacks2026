import { useReviews } from "../../hooks/useReviews";
import StarRating from "../../components/shared/StarRating";
import ReviewCard from "../../components/shared/ReviewCard";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

export default function DriverReviews() {
  const { reviews, loading } = useReviews();

  if (loading) return <LoadingSpinner />;

  const avg = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-heading">Your Reviews</h1>
        <p className="page-subheading">What customers are saying.</p>
      </div>

      <div className="card-bordered p-6 flex flex-col items-center gap-2">
        <p className="text-5xl font-bold text-gray-900 dark:text-gray-50">
          {reviews.length ? avg.toFixed(1) : "—"}
        </p>
        {reviews.length > 0 && <StarRating rating={avg} size="lg" />}
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
        </p>
      </div>

      {reviews.length === 0 ? (
        <p className="text-sm text-center text-gray-400 dark:text-gray-500 py-8">
          No reviews yet — complete your first delivery to start earning feedback.
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <ReviewCard
              key={r.id}
              reviewer={r.reviewer?.full_name ?? "Customer"}
              rating={r.rating}
              comment={r.comment}
              date={r.created_at}
            />
          ))}
        </div>
      )}
    </div>
  );
}
