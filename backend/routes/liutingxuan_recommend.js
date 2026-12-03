/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：猜你喜欢路由，最终路径前缀为 /api/liu_recommend
 */
const express = require('express');
const liu_recommendController = require('../controllers/liutingxuan_recommend_controller');

const liu_router = express.Router();

liu_router.get('/liu_recommend', liu_recommendController.liu_recommend);

module.exports = liu_router;