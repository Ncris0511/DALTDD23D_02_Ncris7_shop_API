const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController.js");
const {
  verifyIdToken,
  verifyAdmin,
} = require("../middlewares/authMiddleware.js");

//Phần công khai
router.get("/", productController.getAllProducts);
router.get("/:id", productController.getDetailProduct);
//Phần admin
router.post("/", verifyIdToken, verifyAdmin, productController.createProduct);
router.post(
  "/:product_id/variants",
  verifyIdToken,
  verifyAdmin,
  productController.addProductVariant
);
router.delete(
  "/:id",
  verifyIdToken,
  verifyAdmin,
  productController.deleteProduct
);

module.exports = router;
