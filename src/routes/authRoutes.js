const express = require('express');
const router = express.Router();
const {verifyIdToken} = require('../middlewares/authMiddleware.js');

//Import controller bạn vừa hoàn thành 
const authController = require('../controllers/authController.js');
//Định nghĩa các đường dẫn

//Đăng ký tài khoản thường(POST /api/auth/register)
router.post('/register',authController.register);
//Đăng nhập tài khoản thường(POST /api/auth/login)
router.post('/login',authController.login);
//get profile
router.get('/profile',verifyIdToken,authController.getProfile);
//logout
router.post('/logout',verifyIdToken,authController.logout);
router.post("/reset-password-email", authController.resetPasswordViaEmail);
module.exports = router;