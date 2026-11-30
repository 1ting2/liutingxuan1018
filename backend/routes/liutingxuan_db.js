/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试路由，最终路径为 /api/liu_db/connect
 */
const express = require('express');
const liu_dbController = require('../controllers/liutingxuan_db_controller');

const liu_router = express.Router();

liu_router.post('/liu_db/connect', liu_dbController.liu_connectDatabase);

module.exports = liu_router;