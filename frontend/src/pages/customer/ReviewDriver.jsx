import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useReviews } from "../../hooks/useReviews";
import { StarRatingInput } from "../../components/shared/StarRating";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

export default function ReviewDriver() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { submitReview } = useReviews();

  const [order, setOrder] = useState(null);
  const [loadingOrder, setLoadingOrder] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [repeatDriver, setRepeatDriver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    supabase
      .from("orders")
      .select("id, driver_id, status")
      .eq("id", orderId)
      .single()
      .then(({ data, error: err }) => {
        if (err) setError("Order not found.");
        else setOrder(data);
        setLoadingOrder(false);
      });
  }, [orderId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!order?.driver_id) {
      setError("No driver assigned to this order yet.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await submitReview({
        orderId,
        revieweeId: order.driver_id,
        reviewerRole: "customer",
        rating,
        comment,
        repeatDriver,
      });
      setSubmitted(true);
      setTimeout(() => navigate("/customer"), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingOrder) return <LoadingSpinner />;

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-5xl">🙌</p>
        <p className="text-xl font-semibold text-gray-900 dark:text-gray-50">Thanks for the feedback!</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">Heading back to your dashboard…</p>
      </div>
    );
  }

  if (!order?.driver_id) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-gray-500 dark:text-gray-400 text-sm">No driver has been assigned to this order yet.</p>
        <button onClick={() => navigate(-1)} className="btn-secondary">Go back</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          ← Back
        </button>
        <h1 className="page-heading mt-3">Rate Your Driver</h1>
        <p className="page-subheading">Your feedback helps the community.</p>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card-bordered p-5 flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">How was your driver?</p>
          <StarRatingInput value={rating} onChange={setRating} />
        </div>

        <div className="card-bordered p-5 space-y-3">
          <label className="label">Leave a comment</label>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Easy pickup, friendly driver…"
            className="input-base resize-none"
          />
        </div>

        <div className="card-bordered p-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Request this driver again?</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">We'll try to match you next time</p>
          </div>
          <button
            type="button"
            onClick={() => setRepeatDriver((v) => !v)}
            className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0
              ${repeatDriver ? "bg-blue-500" : "bg-gray-200 dark:bg-gray-700"}`}
          >
            <div
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform
                ${repeatDriver ? "translate-x-6" : "translate-x-0.5"}`}
            />
          </button>
        </div>

        <button
          type="submit"
          disabled={rating === 0 || submitting}
          className="btn-primary w-full"
        >
          {submitting ? "Submitting…" : "Submit Review"}
        </button>
      </form>
    </div>
  );
}
