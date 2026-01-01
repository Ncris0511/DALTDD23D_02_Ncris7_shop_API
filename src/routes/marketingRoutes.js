const express = require("express");
const router = express.Router();
const marketingController = require("../controllers/marketingController.js");
const {verifyIdToken,verifyAdmin} = require('../middlewares/authMiddleware.js');
//BANNER
router.get("/banners", marketingController.getBanners); // Ai cũng xem được
router.post(
  "/banners",
  verifyIdToken,
  verifyAdmin,
  marketingController.createBanner
); // Admin thêm

//VOUCHER
router.post(
  "/vouchers",
  verifyIdToken,
  verifyAdmin,
  marketingController.createVoucher
); // Admin tạo mã
router.post("/vouchers/check", verifyIdToken, marketingController.checkVoucher); // Khách check mã

module.exports = router;
