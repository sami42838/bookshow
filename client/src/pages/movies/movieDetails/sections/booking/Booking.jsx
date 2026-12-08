import React, { useMemo, useState } from "react";
import style from "./Booking.module.scss";
import Button from "../../../../../components/atoms/buttons/Button";
import { Icon } from "@iconify/react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

function formatLocalDateISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [weekOffset, setWeekOffset] = useState(0);

  const weekDates = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }).map((_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + weekOffset * 7 + index);

      return {
        date: formatLocalDateISO(date),
        day: new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(date),
        dayNumber: date.getDate(),
        month: new Intl.DateTimeFormat("en-IN", { month: "short" }).format(date),
      };
    });
  }, [weekOffset]);

  const [selectedDate, setSelectedDate] = useState(() => formatLocalDateISO(new Date()));

  return (
    <main className={style.container}>
      <h3>Choose Date</h3>
      <div className={style.content}>
        <div className={style.datePicker}>
          <button
            type="button"
            className={style.arrow}
            disabled={weekOffset === 0}
            onClick={() => setWeekOffset((prev) => Math.max(0, prev - 1))}
            aria-label="Previous week"
            style={{ opacity: weekOffset === 0 ? 0.35 : 1 }}
          >
            <Icon icon="mdi:chevron-left" />
          </button>

          {weekDates.map((d) => (
            <button
              type="button"
              key={d.date}
              className={`${style["date-btn"]} ${
                selectedDate === d.date ? style.active : ""
              }`}
              onClick={() => setSelectedDate(d.date)}
            >
              <span>{d.day}</span>
              <span>{d.dayNumber}</span>
              <span style={{ fontSize: "10px", opacity: 0.75 }}>{d.month}</span>
            </button>
          ))}

          <button
            type="button"
            className={style.arrow}
            disabled={weekOffset >= 4}
            onClick={() => setWeekOffset((prev) => Math.min(4, prev + 1))}
            aria-label="Next week"
            style={{ opacity: weekOffset >= 4 ? 0.35 : 1 }}
          >
            <Icon icon="mdi:chevron-right" />
          </button>
        </div>
        <Button
          className={style["book-now-btn"]}
          text="Book Now"
          clickHandler={() => {
            if (!selectedDate) {
              toast.warning("Please select a date");
            } else {
              navigate(`/movies/${id}/${selectedDate}`);
            }
          }}
        />
      </div>
    </main>
  );
};

export default Booking;
