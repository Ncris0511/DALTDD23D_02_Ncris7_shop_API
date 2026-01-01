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
//Đăng nhập bằng gg (POST/api/auth/google)
router.post('/google',authController.loginGoogle);
//Đăng nhập bằng fb(POST/api/auth/facebook)
router.post('/facebook',authController.loginFacebook);
//get profile
router.get('/profile',verifyIdToken,authController.getProfile);
//logout
router.post('/logout',verifyIdToken,authController.logout);
module.exports = router;