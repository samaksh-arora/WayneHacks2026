import StarRating from "../../components/shared/StarRating";
import ReviewCard from "../../components/shared/ReviewCard";

// Mock reviews from drivers about this customer
const MOCK_REVIEWS = [
  {
    id: 1,
    reviewer: "Aisha Patel",
    rating: 5,
    comment: "Laundry was well-sorted and ready at the door. Great customer!",
    date: "2026-04-09",
  },
  {
    id: 2,
    reviewer: "Marcus Rivera",
    rating: 4,
    comment: "Easy pickup, clear instructions.",
    date: "2026-04-07",
  },
];

export default function CustomerReviews() {
  const avg = MOCK_REVIEWS.reduce((s, r) => s + r.rating, 0) / MOCK_REVIEWS.length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-heading">Your Reviews</h1>
        <p className="page-subheading">Feedback from your drivers.</p>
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
