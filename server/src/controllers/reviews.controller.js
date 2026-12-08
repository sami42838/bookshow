const Review = require("../model/reviews.model");
const Booking = require("../model/bookings.model");
const Movie = require("../model/movies.model");

async function getMovieReviews(req, res) {
  try {
    const { movieId } = req.params;
    const reviews = await Review.find({ movieId, isDeleted: false })
      .populate("userId", "name profileImage")
      .sort({ createdAt: -1 });

    const count = reviews.length;
    const averageRating =
      count > 0
        ? Number(
            (
              reviews.reduce((sum, item) => sum + (item.rating || 0), 0) / count
            ).toFixed(1)
          )
        : 0;

    return res.status(200).json({
      success: true,
      result: reviews,
      averageRating,
      count,
    });
  } catch (error) {
    console.error("getMovieReviews error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load reviews",
    });
  }
}

async function createReview(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { movieId, review, rating } = req.body || {};
    const trimmedReview = typeof review === "string" ? review.trim() : "";
    const numericRating = Number(rating);

    if (!movieId || !trimmedReview || !Number.isFinite(numericRating)) {
      return res.status(400).json({
        success: false,
        message: "Movie, rating, and review text are required",
      });
    }

    if (trimmedReview.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Review must be at least 10 characters long",
      });
    }

    if (numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    const movie = await Movie.findById(movieId).select("_id");
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: "Movie not found",
      });
    }

    const existingReview = await Review.findOne({
      userId,
      movieId,
      isDeleted: false,
    });
    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this movie",
      });
    }

    const completedBooking = await Booking.findOne({
      userId,
      movieId,
      "payments.status": "Completed",
    }).select("_id");

    const created = await Review.create({
      userId,
      movieId,
      bookingId: completedBooking?._id,
      verifiedBooking: Boolean(completedBooking),
      review: trimmedReview,
      rating: numericRating,
    });

    const populated = await Review.findById(created._id).populate(
      "userId",
      "name profileImage"
    );

    return res.status(201).json({
      success: true,
      result: populated,
      message: "Review submitted successfully",
    });
  } catch (error) {
    console.error("createReview error:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to submit review",
    });
  }
}

async function deleteReview(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const existing = await Review.findOne({ _id: id, isDeleted: false });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    if (!userId || existing.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this review",
      });
    }

    existing.isDeleted = true;
    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("deleteReview error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
}

module.exports = {
  getMovieReviews,
  createReview,
  deleteReview,
};
