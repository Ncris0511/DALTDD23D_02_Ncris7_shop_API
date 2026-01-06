const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/categoryController.js');

const{ verifyIdToken,verifyAdmin } = require('../middlewares/authMiddleware.js');
//Xem danh mục ai cũng xem được
router.get('/',CategoryController.getAllCategories);
module.exports = router;