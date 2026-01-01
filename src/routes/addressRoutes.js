const express = require("express");
const router = express.Router();
const addressController = require("../controllers/addressController");

const { verifyIdToken } = require("../middlewares/authMiddleware.js");

router.get("/", verifyIdToken, addressController.getMyAddress);
router.post("/", verifyIdToken, addressController.addAddress);
router.put("/:id", verifyIdToken, addressController.updateAddress);
router.delete("/:id", verifyIdToken, addressController.deleteAddress);
module.exports = router;
