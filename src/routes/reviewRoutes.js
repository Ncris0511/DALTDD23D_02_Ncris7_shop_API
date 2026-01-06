const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController.js");
const { verifyIdToken } = require('../middlewares/authMiddleware.js');

router.post('/',verifyIdToken, reviewController.addReview);

router.get('/order/:order_id', verifyIdToken, reviewController.getReviewByOrder);

module.exports = router;