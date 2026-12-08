const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const { requireAuth } = require("../middlewares");
const { calculateSeatsAmount } = require("../utils/bookingUtils");

const router = express.Router();

function getRazorpayClient() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

router.get("/get-razorpay-key-id", (req, res) => {
  res.json({ razorpay_key_id: process.env.RAZORPAY_KEY_ID || "" });
});

router.post("/order", requireAuth, async (req, res) => {
  const { amount, seats, orderId } = req.body || {};

  try {
    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: "Payment gateway is not configured",
      });
    }

    const computedAmount =
      Array.isArray(seats) && seats.length > 0
        ? calculateSeatsAmount(seats)
        : Number(amount);

    if (!Number.isFinite(computedAmount) || computedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid payment amount is required",
      });
    }

    const options = {
      amount: Math.round(computedAmount * 100),
      currency: "INR",
      receipt: orderId || `ORDER_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    return res.json({
      success: true,
      order_id: order.id,
      currency: order.currency,
      amount: order.amount,
    });
  } catch (error) {
    console.error("Razorpay order error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create payment order",
    });
  }
});

router.post("/verify", requireAuth, (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body || {};

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({
      success: false,
      message: "Missing payment verification details",
    });
  }

  if (!process.env.RAZORPAY_KEY_SECRET) {
    return res.status(503).json({
      success: false,
      message: "Payment gateway is not configured",
    });
  }

  const body = `${razorpay_order_id}|${razorpay_payment_id}`;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");

  if (expectedSignature === razorpay_signature) {
    return res.json({ success: true });
  }
  return res
    .status(400)
    .json({ success: false, message: "Payment verification failed" });
});

module.exports = router;
