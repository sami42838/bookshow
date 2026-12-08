import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import {
  createReview,
  deleteReview,
  getMovieReviews,
} from "../../../../../api/reviews";
import { toggleLoginPopup } from "../../../../../store/slices/popUpSlice";
import Button from "../../../../../components/atoms/buttons/Button";
import style from "./Reviews.module.scss";

const Reviews = () => {
  const { id: movieId } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!movieId) return;
    setLoading(true);
    try {
      const res = await getMovieReviews(movieId);
      setReviews(res.data?.result || []);
      setAverageRating(res.data?.averageRating || 0);
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const userHasReviewed = Boolean(
    user?._id && reviews.some((r) => r.userId?._id === user._id)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?._id) {
      toast.info("Please log in to post a review");
      dispatch(toggleLoginPopup());
      return;
    }

    const trimmed = reviewText.trim();
    if (trimmed.length < 10) {
      toast.warning("Review must be at least 10 characters long");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createReview({
        movieId,
        rating,
        review: trimmed,
      });
      if (res.data?.success) {
        toast.success("Review submitted!");
        setReviewText("");
        setRating(5);
        await fetchReviews();
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to submit review"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await deleteReview(reviewId);
      toast.success("Review deleted");
      await fetchReviews();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to delete review"
      );
    }
  };

  return (
    <section className={style.container}>
      <div className={style.header}>
        <div>
          <h3>Audience Reviews</h3>
          <p className={style.subtitle}>
            {reviews.length > 0
              ? `${averageRating} / 5 average across ${reviews.length} review${
                  reviews.length === 1 ? "" : "s"
                }`
              : "Be the first to review this movie"}
          </p>
        </div>
      </div>

      {!userHasReviewed && (
        <form className={style.form} onSubmit={handleSubmit}>
          <div className={style.ratingRow}>
            <span>Your Rating:</span>
            <div className={style.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`${style.starBtn} ${
                    star <= rating ? style.activeStar : ""
                  }`}
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                >
                  <Icon icon="mdi:star" />
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share your thoughts on the story, visuals, and performances (min 10 characters)..."
            rows={3}
            maxLength={1000}
          />

          <div className={style.formActions}>
            <span className={style.charCount}>{reviewText.length}/1000</span>
            <Button
              type="submit"
              text={submitting ? "Submitting..." : "Post Review"}
              disabled={submitting}
              className={style.submitBtn}
            />
          </div>
        </form>
      )}

      {loading ? (
        <p className={style.statusText}>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className={style.statusText}>No reviews yet.</p>
      ) : (
        <div className={style.list}>
          {reviews.map((item) => {
            const isOwner = user?._id && item.userId?._id === user._id;
            return (
              <article key={item._id} className={style.reviewCard}>
                <div className={style.cardHeader}>
                  <div className={style.author}>
                    <div className={style.avatar}>
                      {(item.userId?.name || "U")[0].toUpperCase()}
                    </div>
                    <div>
                      <div className={style.authorName}>
                        {item.userId?.name || "BookShow User"}
                        {item.verifiedBooking && (
                          <span className={style.verifiedBadge}>
                            <Icon icon="mdi:check-decagram" /> Verified Ticket
                          </span>
                        )}
                      </div>
                      <span className={style.date}>
                        {new Date(item.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                  <div className={style.cardRight}>
                    <span className={style.ratingBadge}>
                      <Icon icon="mdi:star" /> {item.rating}/5
                    </span>
                    {isOwner && (
                      <button
                        type="button"
                        className={style.deleteBtn}
                        onClick={() => handleDelete(item._id)}
                        title="Delete review"
                      >
                        <Icon icon="mdi:trash-can-outline" />
                      </button>
                    )}
                  </div>
                </div>
                <p className={style.reviewBody}>{item.review}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Reviews;
