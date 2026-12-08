const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const connectDB = require("./src/db");

const app = express();

const defaultOrigins = [
  "http://localhost:5173",
  "https://client-khaki-chi-25.vercel.app",
  "https://client-git-main-shaiksamiulla1313-3363s-projects.vercel.app",
];

const allowedOrigins = (process.env.CORS_ORIGIN || defaultOrigins.join(","))
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const vercelProjectOriginPattern =
  /^https:\/\/client(?:-[a-z0-9-]+)?-shaiksamiulla1313-3363s-projects\.vercel\.app$/;

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, "");
    if (
      allowedOrigins.includes(normalized) ||
      vercelProjectOriginPattern.test(normalized)
    ) {
      return callback(null, true);
    }
    console.log(
      `CORS Error: Origin ${origin} not allowed. Allowed origins:`,
      allowedOrigins
    );
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

// Local modules
const { logMiddleware } = require("./src/middlewares");
const userRouter = require("./src/routes/user.route");
const movieRouter = require("./src/routes/movies.route");
const bookingRouter = require("./src/routes/bookings.route");
const authRouter = require("./src/routes/auth.route");
const paymentRouter = require("./src/routes/payment.route");
const wishlistRouter = require("./src/routes/wishlist.route");
const reviewRouter = require("./src/routes/reviews.route");

// Middlewares
app.use(logMiddleware);

app.get("/", (req, res) => {
  res.status(200).send("Server is Running");
});

app.get("/api/health", async (req, res) => {
  let dbError = null;
  try {
    await connectDB();
  } catch (err) {
    dbError = err.message;
  }

  res.status(dbError ? 500 : 200).json({
    status: dbError ? "error" : "ok",
    dbState: mongoose.connection.readyState,
    dbName: mongoose.connection.name || null,
    ...(dbError ? { dbError } : {}),
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB connection is ready for serverless/API invocations
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    return next();
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: err.message,
    });
  }
});

// Routes
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/users", wishlistRouter);
app.use("/api/movies", movieRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/reviews", reviewRouter);

// Global error handler
app.use((err, req, res, _next) => {
  console.error("Unhandled server error:", err.message);
  const status = err.message === "Not allowed by CORS" ? 403 : 500;
  res.status(status).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  connectDB()
    .catch((err) => console.error("Initial DB connection failed:", err.message))
    .finally(() => {
      app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
      });
    });
}

module.exports = app;
