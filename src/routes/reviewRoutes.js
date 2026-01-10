const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { verifyIdToken } = require("../middlewares/authMiddleware");

// Viết đánh giá (Cần đăng nhập)
router.post("/add", verifyIdToken, reviewController.addReview);

// Xem đánh giá theo Product ID (Không cần đăng nhập cũng xem được)
router.get("/product/:product_id", reviewController.getReviewsByProduct);

module.exports = router;