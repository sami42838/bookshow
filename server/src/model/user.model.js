const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: [true, "Email should be unique!"],
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
    },
    age: {
      type: Number,
      required: false,
    },
    profileImage: {
      type: String,
      required: false,
      default: "",
    },
    lastLogin: {
      type: Date,
      default: Date.now,
    },
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Movies",
      },
    ],
  },
  { timestamps: true }
);

const usersCollection = process.env.USERS_COLLECTION || "users";
const user = mongoose.model("Users", userSchema, usersCollection);

module.exports = user;
