import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./useAuth";

/**
 * Fetch reviews where the current user is the reviewee, and expose a
 * submitReview mutation for writing new reviews.
 */
export function useReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setReviews([]);
      setLoading(false);
      return;
    }
    fetchReviews();
  }, [user?.id]);

  async function fetchReviews() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*, reviewer:reviewer_id(full_name)")
        .eq("reviewee_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setReviews(data ?? []);
    } catch (err) {
      console.error("[useReviews] fetch failed:", err.message);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }

  /**
   * @param {object} params
   * @param {string} params.orderId
   * @param {string} params.revieweeId - UUID of the user being reviewed
   * @param {"customer"|"driver"} params.reviewerRole - role of the submitter
   * @param {number}  params.rating - 1–5
   * @param {string}  [params.comment]
   * @param {boolean} [params.repeatDriver]
   */
  async function submitReview({ orderId, revieweeId, reviewerRole, rating, comment, repeatDriver = false }) {
    if (!user) throw new Error("Must be authenticated to submit a review");

    const { error } = await supabase.from("reviews").insert({
      order_id: orderId,
      reviewer_id: user.id,
      reviewee_id: revieweeId,
      reviewer_role: reviewerRole,
      rating,
      comment: comment || null,
      repeat_driver: repeatDriver,
    });

    if (error) throw error;
  }

  return { reviews, loading, submitReview };
}
