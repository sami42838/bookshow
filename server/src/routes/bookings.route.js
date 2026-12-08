const express = require("express");
const { requireAuth } = require("../middlewares");

const router = express.Router();

const {
  createBooking,
  getBookedSeats,
  getAllBookings,
  deleteBooking,
  getBookingByUser,
} = require("../controllers/bookings.controller");

router.get("/booked-seats", getBookedSeats);
router.post("/", requireAuth, createBooking);
router.get("/all", requireAuth, getAllBookings);
router.get("/user/:id", requireAuth, getBookingByUser);
router.delete("/:id", requireAuth, deleteBooking);

module.exports = router;
