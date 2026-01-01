const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/categoryController.js');

const{ verifyIdToken,verifyAdmin } = require('../middlewares/authMiddleware.js');
//Xem danh mục ai cũng xem được
router.get('/',CategoryController.getAllCategories);

//Thêm xóa sửa phải qua 2 cửa đăng nhập -> ktra Admin
router.post('/',verifyIdToken,verifyAdmin,CategoryController.createCategory);
router.put('/:id',verifyIdToken,verifyAdmin,CategoryController.updateCategory);
router.post('/:id',verifyIdToken,verifyAdmin,CategoryController.deleteCategory);

module.exports = router;