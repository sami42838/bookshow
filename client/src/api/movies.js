import axios from "./_api";

const getAllMovies = (paramsOrPage = 1, limit = 10) => {
  if (typeof paramsOrPage === "object" && paramsOrPage !== null) {
    return axios.get("/api/movies/all", {
      params: { withMeta: "true", ...paramsOrPage },
    });
  }
  return axios.get(`/api/movies/all?page=${paramsOrPage}&limit=${limit}`);
};

const searchMovies = (title) => {
  return axios.get(`/api/movies?title=${encodeURIComponent(title)}`);
};

const getMovie = (id) => {
  return axios.get(`/api/movies/${id}`);
};

const getHomepageMovies = () => {
  return axios.get(`/api/movies/homepage`);
};

const getRecommendedMovies = (movieId, limit = 4) => {
  return axios.get("/api/movies/recommended", {
    params: { movieId, limit },
  });
};

const getCast = (id) => {
  return axios.get(`/api/movies/${id}/cast`);
};

const getTailers = (id) => {
  return axios.get(`/api/movies/${id}/trailer`);
};

export {
  getAllMovies,
  searchMovies,
  getMovie,
  getHomepageMovies,
  getRecommendedMovies,
  getCast,
  getTailers,
};
