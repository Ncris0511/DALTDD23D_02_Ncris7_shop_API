const express = require("express");
const router = express.Router();
const marketingController = require("../controllers/marketingController.js");
const {verifyIdToken,verifyAdmin} = require('../middlewares/authMiddleware.js');
//BANNER
router.get("/banners", marketingController.getBanners); // Ai cũng xem được
router.post("/vouchers/check", verifyIdToken, marketingController.checkVoucher); // Khách check mã

module.exports = router;
  