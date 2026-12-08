const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middlewares");
const {
  addToWishlist,
  removeFromWishlist,
  getUserWishlist,
} = require("../controllers/wishlist.controller");

router.post("/wishlist", requireAuth, addToWishlist);
router.delete("/wishlist/:movieId", requireAuth, removeFromWishlist);
router.get("/:userId/wishlist", requireAuth, getUserWishlist);

module.exports = router;
