const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController.js");
const { verifyIdToken } = require('../middlewares/authMiddleware.js');

//Viết đánh giá (Cần đăng nhập)
router.post("/", verifyIdToken, reviewController.addReview);

//Xem đánh giá của 1 sản phẩm (Ai xem cũng được, không cần Token)
router.get("/:product_id", reviewController.getProductReviews);

module.exports = router;
