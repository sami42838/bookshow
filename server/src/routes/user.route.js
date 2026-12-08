const express = require("express");

const {
  createUser,
  loginUser,
  getLoggedUser,
  updateProfile,
  logoutUser,
} = require("../controllers/user.controller");

const router = express.Router();
const { authMiddleware, requireAuth } = require("../middlewares");

router.post("/signup", createUser);
router.post("/login", loginUser);
router.get("/me", authMiddleware, getLoggedUser);
router.put("/me", requireAuth, updateProfile);
router.get("/logout", authMiddleware, logoutUser);

module.exports = router;
