/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：认证路由，最终路径前缀为 /api/liu_auth
 */
const express = require('express');
const liu_authController = require('../controllers/liutingxuan_auth_controller');
const { liu_authRequired } = require('../middleware/liutingxuan_auth');

const liu_router = express.Router();

liu_router.post('/liu_auth/register', liu_authController.liu_register);
liu_router.post('/liu_auth/login', liu_authController.liu_login);
liu_router.get('/liu_auth/me', liu_authRequired, liu_authController.liu_me);

module.exports = liu_router;