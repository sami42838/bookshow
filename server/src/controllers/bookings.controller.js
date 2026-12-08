const crypto = require("crypto");
const Booking = require("../model/bookings.model.js");
const {
  VALID_SLOTS,
  isValidSeatId,
  calculateSeatsAmount,
  normalizeDateRange,
  isPastBookingDate,
} = require("../utils/bookingUtils");

function verifyRazorpaySignature(orderId, paymentId, signature) {
  if (!process.env.RAZORPAY_KEY_SECRET) return false;
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return expected === signature;
}

async function createBooking(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { movieId, seat, seats, slot, bookingDate, payments } = req.body || {};
    const rawSeats = seats || (seat ? (Array.isArray(seat) ? seat : [seat]) : []);
    const seatsToBook = [...new Set(rawSeats.map((s) => String(s).trim().toUpperCase()))];

    if (!movieId || seatsToBook.length === 0 || !slot || !bookingDate) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields (movieId, seats, slot, bookingDate)",
      });
    }

    if (!VALID_SLOTS.includes(slot)) {
      return res.status(400).json({
        success: false,
        message: "Invalid time slot",
      });
    }

    if (seatsToBook.length > 5) {
      return res.status(400).json({
        success: false,
        message: "You can book maximum 5 seats at a time",
      });
    }

    const invalidSeat = seatsToBook.find((s) => !isValidSeatId(s));
    if (invalidSeat) {
      return res.status(400).json({
        success: false,
        message: `Invalid seat selection: ${invalidSeat}`,
      });
    }

    const dateRange = normalizeDateRange(bookingDate);
    if (!dateRange) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking date",
      });
    }

    if (isPastBookingDate(bookingDate)) {
      return res.status(400).json({
        success: false,
        message: "Cannot book tickets for a past date",
      });
    }

    if (
      payments?.razorpay_order_id &&
      payments?.razorpay_signature &&
      payments?.id
    ) {
      const validSig = verifyRazorpaySignature(
        payments.razorpay_order_id,
        payments.id,
        payments.razorpay_signature
      );
      if (!validSig) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment signature",
        });
      }
    }

    const alreadyBooked = await Booking.findOne({
      movieId,
      seat: { $in: seatsToBook },
      slot,
      "payments.status": { $in: ["Completed", "Pending"] },
      bookingDate: {
        $gte: dateRange.start,
        $lte: dateRange.end,
      },
    });

    if (alreadyBooked) {
      return res.status(409).json({
        success: false,
        message: "One or more seats are already booked for this movie and slot",
      });
    }

    const computedAmount = calculateSeatsAmount(seatsToBook);

    const bookingData = {
      userId,
      movieId,
      seat: seatsToBook,
      slot,
      bookingDate: dateRange.start,
      amount: computedAmount,
      payments: {
        id: payments?.id || `PAY_${Date.now()}`,
        status: payments?.status || "Completed",
        initiatedAt: payments?.initiatedAt || new Date(),
        amount: computedAmount,
      },
    };

    const booking = await Booking.create(bookingData);

    return res.status(201).json({
      success: true,
      result: booking,
      message: "Ticket booked successfully",
    });
  } catch (error) {
    console.error("Booking error:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to book ticket",
      error: "Failed to book ticket",
    });
  }
}

async function getBookedSeats(req, res) {
  try {
    const { movieId, date, slot } = req.query;

    if (!movieId || !date || !slot) {
      return res.status(400).json({
        success: false,
        message: "movieId, date, and slot are required",
      });
    }

    const dateRange = normalizeDateRange(date);
    if (!dateRange) {
      return res.status(400).json({
        success: false,
        message: "Invalid date",
      });
    }

    const bookings = await Booking.find({
      movieId,
      slot,
      "payments.status": "Completed",
      bookingDate: { $gte: dateRange.start, $lte: dateRange.end },
    }).select("seat");

    const seats = bookings.flatMap((booking) =>
      Array.isArray(booking.seat) ? booking.seat : [booking.seat]
    );

    return res.status(200).json({
      success: true,
      seats: [...new Set(seats)],
    });
  } catch (error) {
    console.error("getBookedSeats error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch booked seats",
    });
  }
}

async function getBookingByUser(req, res) {
  try {
    const userId = req.params.id;

    if (!req.userId || req.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view these bookings",
      });
    }

    const bookings = await Booking.find({ userId })
      .populate("movieId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      result: bookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "Failed to fetch bookings",
    });
  }
}

async function getAllBookings(req, res) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { date, status, movieId, slot } = req.query;
    const query = { userId: req.userId };

    if (movieId) query.movieId = movieId;
    if (slot) query.slot = slot;
    if (date) {
      const range = normalizeDateRange(date);
      if (range) {
        query.bookingDate = { $gte: range.start, $lte: range.end };
      }
    }
    if (status) query["payments.status"] = status;

    const bookings = await Booking.find(query)
      .populate("movieId")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, result: bookings });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "Failed to fetch bookings",
    });
  }
}

async function deleteBooking(req, res) {
  try {
    const bookingId = req.params.id;
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking ID not found",
      });
    }

    if (!req.userId || booking.userId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this booking",
      });
    }

    await Booking.findByIdAndDelete(bookingId);

    return res.status(200).json({
      success: true,
      result: booking,
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = {
  createBooking,
  getBookedSeats,
  getAllBookings,
  deleteBooking,
  getBookingByUser,
};
