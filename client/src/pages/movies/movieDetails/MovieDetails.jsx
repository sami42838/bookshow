import React from "react";
import style from "./MovieDetails.module.scss";
import Detail from "./sections/details/Details";
import Reviews from "./sections/reviews/Reviews";
import Recommendation from "./sections/recommendation/Recommendation";

const MovieDetails = () => {
  return (
    <main className={style.container}>
      <Detail />
      <Reviews />
      <Recommendation />
    </main>
  );
};

export default MovieDetails;
