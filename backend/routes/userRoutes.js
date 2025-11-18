const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../config/auth');

// 注册用户
router.post('/users', userController.register);

// 登录用户
router.post('/users/login', userController.login);

// 获取当前用户
router.get('/user', authMiddleware, userController.getCurrentUser);

// 更新用户信息
router.put('/user', authMiddleware, userController.updateUser);

// 获取用户信息
router.get('/profiles/:username', userController.getUser);

module.exports = router;