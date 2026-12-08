const express = require("express");
const { requireAuth } = require("../middlewares");
const {
  getMovieReviews,
  createReview,
  deleteReview,
} = require("../controllers/reviews.controller");

const router = express.Router();

router.get("/movie/:movieId", getMovieReviews);
router.post("/", requireAuth, createReview);
router.delete("/:id", requireAuth, deleteReview);

module.exports = router;
