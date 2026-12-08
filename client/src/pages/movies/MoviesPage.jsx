import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Icon } from "@iconify/react";
import style from "./Movies.module.scss";
import Card from "../../components/molecules/card/Card";
import { getAllMovies } from "../../api/movies";

const MoviesPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [genres, setGenres] = useState([]);
  const [languages, setLanguages] = useState([]);

  const [selectedGenre, setSelectedGenre] = useState(
    searchParams.get("genre") || "All"
  );
  const [selectedLanguage, setSelectedLanguage] = useState(
    searchParams.get("language") || "All"
  );
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "rating");
  const [searchText, setSearchText] = useState(searchParams.get("q") || "");

  useEffect(() => {
    const paramSort = searchParams.get("sort");
    if (paramSort) {
      setSortBy(paramSort);
      setPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    getAllMovies({
      page,
      limit: 12,
      genre: selectedGenre,
      language: selectedLanguage,
      sort: sortBy,
      search: searchText.trim(),
    })
      .then((res) => {
        if (!active) return;
        const data = res.data;
        if (Array.isArray(data)) {
          setMovies(data);
          setTotal(data.length);
          setTotalPages(1);
        } else {
          setMovies(data.movies || []);
          setTotal(data.total || 0);
          setTotalPages(data.totalPages || 1);
          if (data.filters?.genres) setGenres(data.filters.genres);
          if (data.filters?.languages) setLanguages(data.filters.languages);
        }
      })
      .catch((err) => {
        console.error("Failed to load movies", err);
        if (active) setMovies([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, selectedGenre, selectedLanguage, sortBy, searchText]);

  const handleGenreSelect = (genre) => {
    setSelectedGenre(genre);
    setPage(1);
  };

  const resetFilters = () => {
    setSelectedGenre("All");
    setSelectedLanguage("All");
    setSortBy("rating");
    setSearchText("");
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className={style.moviesPage}>
      <div className={style.headerRow}>
        <div>
          <h2>Now Showing</h2>
          <p className={style.countText}>
            {total} movie{total === 1 ? "" : "s"} available
          </p>
        </div>

        <div className={style.controls}>
          <div className={style.searchInputWrap}>
            <Icon icon="ic:outline-search" />
            <input
              type="text"
              placeholder="Filter by title..."
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            value={selectedLanguage}
            onChange={(e) => {
              setSelectedLanguage(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by language"
          >
            <option value="All">All Languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            aria-label="Sort movies"
          >
            <option value="rating">Top Rated</option>
            <option value="newest">Newest Releases</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {genres.length > 0 && (
        <div className={style.genrePills}>
          {["All", ...genres].map((genre) => (
            <button
              key={genre}
              type="button"
              className={`${style.pill} ${
                selectedGenre === genre ? style.activePill : ""
              }`}
              onClick={() => handleGenreSelect(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className={style.skeletonGrid}>
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className={style.skeletonCard} />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className={style.emptyState}>
          <Icon icon="mdi:movie-off-outline" className={style.emptyIcon} />
          <h3>No movies match your filters</h3>
          <button type="button" onClick={resetFilters} className={style.resetBtn}>
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className={style.moviesGrid}>
            {movies.map((movie) => (
              <Card
                key={movie._id}
                {...movie}
                clickHandler={() => navigate(`/movies/${movie._id}`)}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className={style.pagination}>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MoviesPage;
