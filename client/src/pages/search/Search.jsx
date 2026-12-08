import React, { useEffect, useState } from "react";
import style from "./Search.module.scss";
import { useLocation, useNavigate } from "react-router-dom";
import Star from "../../assets/Star.png";
import Button from "../../components/atoms/buttons/Button";
import TrailerModal from "../../components/molecules/TrailerModal/TrailerModal";
import { searchMovies } from "../../api/movies";

const Search = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const query = params.get("query")?.trim() || "";

  const [searchInput, setSearchInput] = useState(query);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTrailer, setActiveTrailer] = useState(null);

  useEffect(() => {
    setSearchInput(query);
    if (!query) {
      setFiltered([]);
      return;
    }

    let active = true;
    setLoading(true);
    searchMovies(query)
      .then((res) => {
        if (active) setFiltered(Array.isArray(res.data) ? res.data : []);
      })
      .catch((error) => {
        console.error("Error fetching movies:", error);
        if (active) setFiltered([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query]);

  const handleInlineSearch = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      navigate(`/search?query=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <main className={style.container}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <h1>{query ? `Search Results for "${query}"` : "Search Movies"}</h1>
        <form onSubmit={handleInlineSearch} style={{ display: "flex", gap: "10px" }}>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title or genre..."
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.08)",
              color: "#fff",
              minWidth: "240px",
            }}
          />
          <Button type="submit" text="Search" />
        </form>
      </div>

      <section className={style.result}>
        {loading ? (
          <h2>Loading...</h2>
        ) : !query ? (
          <h2>Enter a movie title or genre to search.</h2>
        ) : filtered.length === 0 ? (
          <h2>No Result Found!</h2>
        ) : (
          filtered.map((data) => (
            <div key={data._id} className={style.card}>
              <div className={style.posterWrap}>
                <img
                  src={data.thumbnailImage}
                  alt={data.title}
                  className={style.poster}
                />
              </div>
              <div className={style.info}>
                <span className={style.language}>
                  {(data.languages?.[0] || "ENGLISH").toUpperCase()}
                </span>
                <h2>{data.title}</h2>
                <p className={style.rating}>
                  <img src={Star} alt="rating" />
                  <span>{data.rating} IMDb Rating</span>
                </p>
                <p className={style.description}>{data.description}</p>
                <p className={style.geners}>
                  <span>{data.duration}</span>
                  <span> • {data.genres?.join(" | ")}</span>
                  <span> • {data.year}</span>
                </p>
                <div className={style.actions}>
                  <Button
                    className={style["watch-trailer-btn"]}
                    text="Watch Trailer"
                    bIcon="octicon:play-16"
                    clickHandler={() =>
                      setActiveTrailer({ id: data._id, title: data.title })
                    }
                  />
                  <Button
                    className={style["buy-ticket-btn"]}
                    text="Buy Ticket"
                    clickHandler={() => navigate(`/movies/${data._id}`)}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </section>

      <TrailerModal
        isOpen={Boolean(activeTrailer)}
        onClose={() => setActiveTrailer(null)}
        movieId={activeTrailer?.id}
        movieTitle={activeTrailer?.title}
      />
    </main>
  );
};

export default Search;
