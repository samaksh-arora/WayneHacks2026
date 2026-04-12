import StarRating from "../../components/shared/StarRating";
import ReviewCard from "../../components/shared/ReviewCard";

// Mock reviews from customers about this driver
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

export default function DriverReviews() {
  const avg = MOCK_REVIEWS.reduce((s, r) => s + r.rating, 0) / MOCK_REVIEWS.length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-heading">Your Reviews</h1>
        <p className="page-subheading">What customers are saying.</p>
      </div>

      {/* Average rating card */}
      <div className="card-bordered p-6 flex flex-col items-center gap-2">
        <p className="text-5xl font-bold text-gray-900 dark:text-gray-50">{avg.toFixed(1)}</p>
        <StarRating rating={avg} size="lg" />
        <p className="text-sm text-gray-500 dark:text-gray-400">{MOCK_REVIEWS.length} reviews</p>
      </div>

      {/* Individual reviews */}
      <div className="space-y-3">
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
  );
}
