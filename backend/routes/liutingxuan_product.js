/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：商品路由，最终路径前缀为 /api/liu_product
 */
const express = require('express');
const liu_productController = require('../controllers/liutingxuan_product_controller');

const liu_router = express.Router();

liu_router.get('/liu_product/list', liu_productController.liu_list);
liu_router.get('/liu_product/detail', liu_productController.liu_detail);
liu_router.get('/liu_product/search', liu_productController.liu_search);
liu_router.get('/liu_product/hot', liu_productController.liu_hot);

module.exports = liu_router;