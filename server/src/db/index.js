require("dotenv").config();
const mongoose = require("mongoose");

let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

function resolveDbName(mongoUri) {
  if (process.env.MONGODB_DB) {
    return process.env.MONGODB_DB;
  }
  const withoutQuery = String(mongoUri).split("?")[0];
  const match = /^mongodb(?:\+srv)?:\/\/[^/]+\/([^/]+)$/.exec(withoutQuery);
  return match && match[1] ? undefined : "bookmyshow";
}

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI or MONGO_URI is not configured");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const dbName = resolveDbName(mongoUri);
    const options = {
      bufferCommands: false,
      ...(dbName ? { dbName } : {}),
    };

    cached.promise = mongoose
      .connect(mongoUri, options)
      .then((mongooseInstance) => {
        console.log("Connected to MongoDB");
        return mongooseInstance;
      })
      .catch((err) => {
        cached.promise = null;
        console.error("Error connecting to MongoDB:", err);
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

if (
  require.main !== module &&
  (process.env.MONGODB_URI || process.env.MONGO_URI) &&
  !process.env.VERCEL
) {
  connectDB().catch(() => {});
}

module.exports = connectDB;
