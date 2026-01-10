const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController.js");

router.get("/", productController.getAllProducts);
router.get("/:id", productController.getDetailProduct);
router.get("/:id/related", productController.getRelatedProducts);

module.exports = router;
