const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController.js");
const { verifyIdToken } = require("../middlewares/authMiddleware.js");
router.get("/profile", verifyIdToken, userController.getMyProfile);
router.put("/profile", verifyIdToken, userController.updateProfile);
router.put("/change-password", verifyIdToken, userController.changePassword);
module.exports = router;
