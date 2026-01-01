const express = require("express");
const router = express.Router();
const wishlistController = require("../controllers/wishlistController.js");
const { verifyIdToken } = require('../middlewares/authMiddleware.js');

router.post("/toggle", verifyIdToken, wishlistController.toggleWishlist); // Thả tim / Bỏ tim
router.get("/", verifyIdToken, wishlistController.getMyWishlist); // Xem danh sách

module.exports = router;
