import React, { useEffect, useState } from "react";
import style from "./Recommendation.module.scss";
import Button from "../../../../../components/atoms/buttons/Button";
import Card from "../../../../../components/molecules/card/Card";
import { Icon } from "@iconify/react";
import { getRecommendedMovies } from "../../../../../api/movies";
import { useNavigate, useParams } from "react-router-dom";

const Recommendation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getRecommendedMovies(id, 4)
      .then((res) => {
        if (active) setMovies(Array.isArray(res.data) ? res.data : []);
      })
      .catch((error) => {
        console.error("Failed to load recommended movies", error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <>
      <section className={style.container}>
        <div className={style.header}>
          <h3>You May Also Like</h3>
          <p onClick={() => navigate("/movies")}>
            <span>View All</span>
            <span>
              <Icon icon={"solar:arrow-right-linear"} />
            </span>
          </p>
        </div>
        {loading ? (
          <p>Loading Recommendation for You...</p>
        ) : movies.length === 0 ? (
          <p>No movies available for you</p>
        ) : (
          <div className={style.moviesGrid}>
            {movies.map((movie) => (
              <Card
                key={movie._id}
                {...movie}
                clickHandler={() => navigate(`/movies/${movie._id}`)}
              />
            ))}
          </div>
        )}
      </section>
      <div className={style.button}>
        <Button
          className={style["showmore-btn"]}
          text="Show More"
          clickHandler={() => navigate("/movies")}
        />
      </div>
    </>
  );
};

export default Recommendation;
