const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController.js");
const {
  verifyIdToken,
  verifyAdmin,
} = require("../middlewares/authMiddleware.js");
router.post("/", verifyIdToken, orderController.createOrder);
router.get("/my-orders", verifyIdToken, orderController.getMyOrders);
router.get("/:id", verifyIdToken, orderController.getOrderDetail);
router.put("/:id/cancel", verifyIdToken, orderController.cancelOrder);

router.get("/", verifyIdToken,verifyAdmin,  orderController.getAllOrders);
router.put(
  "/:id/status",
  verifyIdToken,
  verifyAdmin,
  orderController.updateOrderStatus
);

module.exports = router;
