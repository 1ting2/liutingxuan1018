/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理路由，全部接口需管理员权限，最终路径前缀为 /api/liu_admin
 */
const express = require('express');
const liu_productController = require('../controllers/liutingxuan_admin_product_controller');
const liu_categoryController = require('../controllers/liutingxuan_admin_category_controller');
const liu_userController = require('../controllers/liutingxuan_admin_user_controller');
const liu_statsController = require('../controllers/liutingxuan_admin_stats_controller');
const { liu_adminRequired } = require('../middleware/liutingxuan_auth');

const liu_router = express.Router();

liu_router.use('/liu_admin', liu_adminRequired);

// 商品
liu_router.get('/liu_admin/products', liu_productController.liu_list);
liu_router.post('/liu_admin/products', liu_productController.liu_create);
liu_router.put('/liu_admin/products/:id', liu_productController.liu_update);
liu_router.delete('/liu_admin/products/:id', liu_productController.liu_remove);

// 分类
liu_router.get('/liu_admin/categories', liu_categoryController.liu_list);
liu_router.post('/liu_admin/categories', liu_categoryController.liu_create);
liu_router.put('/liu_admin/categories/:id', liu_categoryController.liu_update);
liu_router.delete('/liu_admin/categories/:id', liu_categoryController.liu_remove);

// 用户
liu_router.get('/liu_admin/users', liu_userController.liu_list);
liu_router.post('/liu_admin/users', liu_userController.liu_create);
liu_router.put('/liu_admin/users/:id', liu_userController.liu_update);
liu_router.delete('/liu_admin/users/:id', liu_userController.liu_remove);

// 统计
liu_router.get('/liu_admin/stats', liu_statsController.liu_stats);

module.exports = liu_router;