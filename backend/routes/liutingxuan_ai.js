/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 购物助手路由，最终路径前缀为 /api/liu_ai
 */
const express = require('express');
const liu_aiController = require('../controllers/liutingxuan_ai_controller');

const liu_router = express.Router();

liu_router.post('/liu_ai/recommend', liu_aiController.liu_recommend);

module.exports = liu_router;