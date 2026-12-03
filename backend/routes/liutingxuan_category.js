/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：分类路由，最终路径为 /api/liu_category/list
 */
const express = require('express');
const liu_productController = require('../controllers/liutingxuan_product_controller');

const liu_router = express.Router();

liu_router.get('/liu_category/list', liu_productController.liu_categories);

module.exports = liu_router;