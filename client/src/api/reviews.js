import axios from "./_api";

export const getMovieReviews = async (movieId) => {
  return await axios.get(`/api/reviews/movie/${movieId}`);
};

export const createReview = async (payload) => {
  return await axios.post("/api/reviews", payload);
};

export const deleteReview = async (reviewId) => {
  return await axios.delete(`/api/reviews/${reviewId}`);
};
