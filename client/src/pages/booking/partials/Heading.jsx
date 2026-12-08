import React from "react";
import Screen from "../../../assets/Screen.png";
import style from "./style.module.scss";

const Heading = ({ movieTitle, selectedDate, selectedTime }) => {
  const formattedDate = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className={style.headingContainer}>
      <h1>{movieTitle ? `${movieTitle} — Select Your Seat` : "Select Your Seat"}</h1>
      {(formattedDate || selectedTime) && (
        <p className={style.showMeta}>
          {formattedDate}
          {selectedTime ? ` • ${selectedTime}` : " • Choose a time slot"}
        </p>
      )}
      <img src={Screen} alt="screen" />
      <div className={style.screen}>SCREEN SIDE</div>
    </div>
  );
};

export default Heading;
