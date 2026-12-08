import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import style from "./MyBooking.module.scss";
import { deleteBookings, getBookingsByUser } from "../../api/bookings";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import Button from "../../components/atoms/buttons/Button";

const MyBooking = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState("all");
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const user = useSelector((state) => state.user.user);
  const userId = user?._id;

  const fetchBookings = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    try {
      const res = await getBookingsByUser(userId);
      setBookings(res.data.result || []);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
      toast.error("Unable to load bookings");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const isUpcoming = (bookingDate) => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return new Date(bookingDate) >= todayStart;
  };

  const filteredBookings = useMemo(() => {
    if (filterTab === "upcoming") {
      return bookings.filter((b) => isUpcoming(b.bookingDate));
    }
    if (filterTab === "past") {
      return bookings.filter((b) => !isUpcoming(b.bookingDate));
    }
    return bookings;
  }, [bookings, filterTab]);

  const handleCancelBooking = async (bookingId) => {
    setCancellingId(bookingId);
    try {
      await deleteBookings(bookingId);
      toast.success("Booking cancelled successfully");
      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
      setConfirmCancelId(null);
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to cancel booking"
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <p className={style.loadingText}>Loading bookings...</p>;

  if (bookings.length === 0) {
    return (
      <section className={style.emptyWrapper}>
        <p className={style.emptyText}>You haven&apos;t booked any tickets yet.</p>
        <Button
          text="Browse Movies"
          clickHandler={() => navigate("/movies")}
        />
      </section>
    );
  }

  return (
    <section className={style.bookingsContainer}>
      <div className={style.headerRow}>
        <h3 className={style.sectionTitle}>My Bookings</h3>
        <div className={style.tabs}>
          {["all", "upcoming", "past"].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`${style.tabBtn} ${
                filterTab === tab ? style.activeTab : ""
              }`}
              onClick={() => setFilterTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <p className={style.emptyText}>No {filterTab} bookings found.</p>
      ) : (
        filteredBookings.map((booking) => {
          const upcoming = isUpcoming(booking.bookingDate);
          const status = booking.payments?.status || "Completed";
          const seatsList = Array.isArray(booking.seat)
            ? booking.seat
            : [booking.seat];

          return (
            <div className={style.bookingCard} key={booking._id}>
              <img
                src={booking.movieId?.thumbnailImage || "/placeholder.png"}
                alt={booking.movieId?.title || "Movie"}
                className={style.movieImage}
                onClick={() =>
                  booking.movieId?._id &&
                  navigate(`/movies/${booking.movieId._id}`)
                }
                style={{ cursor: booking.movieId?._id ? "pointer" : "default" }}
              />

              <div className={style.bookingDetails}>
                <div className={style.titleRow}>
                  <h4 className={style.movieTitle}>
                    {booking.movieId?.title || "N/A"}
                  </h4>
                  <span className={style.statusBadge}>{status}</span>
                </div>
                <p className={style.movieDuration}>
                  {booking.movieId?.duration || "N/A"}
                </p>
                <p className={style.movieDate}>
                  {new Date(booking.bookingDate).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  • {booking.slot}
                </p>
                {booking.payments?.id && (
                  <p className={style.refText}>Ref: {booking.payments.id}</p>
                )}
              </div>

              <div className={style.ticketInfo}>
                <span className={style.price}>
                  ₹{booking.amount || booking.payments?.amount || 0}
                </span>
                <p>
                  Total Tickets: <span>{seatsList.length}</span>
                </p>
                <p>
                  Seat Numbers: <span>{seatsList.join(", ")}</span>
                </p>

                {upcoming && (
                  <div className={style.cancelActions}>
                    {confirmCancelId === booking._id ? (
                      <div className={style.confirmRow}>
                        <button
                          type="button"
                          className={style.confirmBtn}
                          disabled={cancellingId === booking._id}
                          onClick={() => handleCancelBooking(booking._id)}
                        >
                          {cancellingId === booking._id
                            ? "Cancelling..."
                            : "Confirm"}
                        </button>
                        <button
                          type="button"
                          className={style.keepBtn}
                          onClick={() => setConfirmCancelId(null)}
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={style.cancelBtn}
                        onClick={() => setConfirmCancelId(booking._id)}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
};

export default MyBooking;
