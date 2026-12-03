/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：收藏与浏览行为路由，最终路径前缀为 /api/liu_favorite、/api/liu_behavior
 */
const express = require('express');
const liu_favoriteController = require('../controllers/liutingxuan_favorite_controller');
const { liu_authRequired } = require('../middleware/liutingxuan_auth');

const liu_router = express.Router();

liu_router.get('/liu_favorite/list', liu_authRequired, liu_favoriteController.liu_list);
liu_router.post('/liu_favorite/toggle', liu_authRequired, liu_favoriteController.liu_toggle);
liu_router.post('/liu_behavior/view', liu_favoriteController.liu_view);

module.exports = liu_router;