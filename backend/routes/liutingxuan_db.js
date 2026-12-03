/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库状态路由，最终路径为 /api/liu_db/ping
 */
const express = require('express');
const liu_dbController = require('../controllers/liutingxuan_db_controller');

const liu_router = express.Router();

liu_router.get('/liu_db/ping', liu_dbController.liu_ping);

module.exports = liu_router;