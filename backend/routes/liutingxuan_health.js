/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：健康检查路由，最终路径为 /api/liu_health
 */
const express = require('express');
const liu_healthController = require('../controllers/liutingxuan_health_controller');

const liu_router = express.Router();

liu_router.get('/liu_health', liu_healthController.liu_getHealth);

module.exports = liu_router;