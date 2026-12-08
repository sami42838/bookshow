import axios from "./_api";

const createBooking = async (bookingData) => {
  return await axios.post("/api/bookings", bookingData);
};

const getAllBookings = async (params) => {
  return await axios.get("/api/bookings/all", { params });
};

const getBookingsByUser = async (userId) => {
  return await axios.get(`/api/bookings/user/${userId}`);
};

const deleteBookings = async (bookingId) => {
  return await axios.delete(`/api/bookings/${bookingId}`);
};

const getBookedSeats = async (movieId, date, slot) => {
  try {
    const res = await axios.get("/api/bookings/booked-seats", {
      params: { movieId, date, slot },
    });

    if (res.data?.success && Array.isArray(res.data.seats)) {
      return res.data.seats;
    }

    return [];
  } catch (error) {
    console.error("Error fetching booked seats:", error);
    return [];
  }
};

export {
  createBooking,
  getAllBookings,
  getBookingsByUser,
  deleteBookings,
  getBookedSeats,
};
