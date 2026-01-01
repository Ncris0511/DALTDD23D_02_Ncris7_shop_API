//Phải đăng nhập mới được dùng giỏ hàng
const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController.js");
const { verifyIdToken } = require("../middlewares/authMiddleware.js");

router.post("/add", verifyIdToken, cartController.addToCart);
router.get("/", verifyIdToken, cartController.getCart);
router.put("/:id", verifyIdToken, cartController.updateCartItem);
router.delete("/:id", verifyIdToken, cartController.deleteCartItem);

module.exports = router;