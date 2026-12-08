const Movies = require("../model/movies.model.js");
const { escapeRegex } = require("../utils/bookingUtils");

const SORT_MAP = {
  rating: { rating: -1, createdAt: -1 },
  newest: { releaseDate: -1, year: -1 },
  oldest: { releaseDate: 1, year: 1 },
  title: { title: 1 },
};

async function getAllMovies(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const { genre, language, search, sort = "rating", withMeta } = req.query;

    const filter = {};
    if (genre && genre !== "All") {
      filter.genres = { $regex: `^${escapeRegex(genre)}$`, $options: "i" };
    }
    if (language && language !== "All") {
      filter.languages = { $regex: `^${escapeRegex(language)}$`, $options: "i" };
    }
    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { genres: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const sortOrder = SORT_MAP[sort] || SORT_MAP.rating;
    const skip = (page - 1) * limit;

    const projection = {
      title: 1,
      rating: 1,
      duration: 1,
      thumbnailImage: 1,
      genres: 1,
      year: 1,
      languages: 1,
      releaseDate: 1,
    };

    const movies = await Movies.find(filter, projection)
      .sort(sortOrder)
      .skip(skip)
      .limit(limit);

    if (withMeta === "true") {
      const [total, allGenres, allLanguages] = await Promise.all([
        Movies.countDocuments(filter),
        Movies.distinct("genres"),
        Movies.distinct("languages"),
      ]);

      return res.status(200).json({
        success: true,
        movies,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        filters: {
          genres: allGenres.filter(Boolean).sort(),
          languages: allLanguages.filter(Boolean).sort(),
        },
      });
    }

    return res.status(200).json(movies);
  } catch (error) {
    console.error("getAllMovies error:", error);
    return res.status(400).json({
      success: false,
      error: error.message || "Failed to load movies",
    });
  }
}

async function getMovie(req, res) {
  try {
    const { id } = req.params;

    const movie = await Movies.findById(id, {
      title: 1,
      releaseDate: 1,
      duration: 1,
      thumbnailImage: 1,
      genres: 1,
      year: 1,
      description: 1,
      rating: 1,
      cast: 1,
      languages: 1,
      trailer: 1,
    });
    if (!movie) {
      return res.status(404).json({ message: "Movie Not found" });
    }
    return res.status(200).json(movie);
  } catch (error) {
    return res.status(400).json({ error: error.message || "Invalid movie ID" });
  }
}

async function searchMovie(req, res) {
  try {
    const { title } = req.query;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: "title is Required" });
    }

    const safeTitle = escapeRegex(String(title).trim());
    const movies = await Movies.find({
      $or: [
        { title: { $regex: safeTitle, $options: "i" } },
        { genres: { $regex: safeTitle, $options: "i" } },
      ],
    }).select(
      "title thumbnailImage description duration genres releaseDate rating languages year"
    );

    return res.status(200).json(movies);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
}

async function getHomePageMovies(req, res) {
  try {
    const movie = await Movies.aggregate([
      { $sample: { size: 8 } },
      {
        $project: {
          title: 1,
          duration: 1,
          thumbnailImage: 1,
          genres: 1,
          year: 1,
          rating: 1,
          releaseDate: 1,
        },
      },
    ]);
    return res.status(200).json(movie);
  } catch (err) {
    console.error("getHomePageMovies error:", err);
    return res.status(400).json({ error: err.message });
  }
}

async function getCast(req, res) {
  try {
    const { id } = req.params;
    const movie = await Movies.findById(id).select("cast");
    if (!movie) {
      return res.status(404).json({ message: "Movie Not Found" });
    }
    return res.status(200).json(movie.cast);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

async function getTailers(req, res) {
  try {
    const { id } = req.params;
    const movie = await Movies.findById(id).select("trailer");
    if (!movie) {
      return res.status(404).json({ message: "Movie Not Found" });
    }
    return res.status(200).json(movie.trailer);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

async function recommendedMovies(req, res) {
  try {
    const { movieId, limit: rawLimit } = req.query;
    const limit = Math.min(12, Math.max(1, parseInt(rawLimit, 10) || 4));
    const projection = {
      title: 1,
      duration: 1,
      thumbnailImage: 1,
      genres: 1,
      year: 1,
      rating: 1,
    };

    let excludedIds = [];
    let recommendations = [];

    if (movieId) {
      const target = await Movies.findById(movieId).select("genres");
      if (target) {
        excludedIds.push(target._id);
        if (Array.isArray(target.genres) && target.genres.length > 0) {
          recommendations = await Movies.find(
            {
              _id: { $ne: target._id },
              genres: { $in: target.genres },
            },
            projection
          )
            .sort({ rating: -1 })
            .limit(limit);
        }
      }
    }

    if (recommendations.length < limit) {
      const existingIds = [
        ...excludedIds,
        ...recommendations.map((m) => m._id),
      ];
      const fallback = await Movies.find(
        { _id: { $nin: existingIds } },
        projection
      )
        .sort({ rating: -1 })
        .limit(limit - recommendations.length);
      recommendations = [...recommendations, ...fallback];
    }

    return res.status(200).json(recommendations);
  } catch (error) {
    console.error("recommendedMovies error:", error);
    return res.status(500).json({ error: error.message });
  }
}

module.exports = {
  getAllMovies,
  getMovie,
  searchMovie,
  recommendedMovies,
  getHomePageMovies,
  getCast,
  getTailers,
};
