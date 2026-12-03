/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：商品与分类接口控制器
 */
const liu_productModel = require('../models/liutingxuan_product_model');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');

// GET /api/liu_product/list
exports.liu_list = async (liu_req, liu_res) => {
  try {
    const liu_data = await liu_productModel.liu_getList({
      page: liu_req.query.page,
      size: liu_req.query.size,
      liu_category_id: liu_req.query.liu_category_id,
      sort: liu_req.query.sort
    });
    return liu_ok(liu_res, liu_data);
  } catch (liu_err) {
    console.error('[liu_product.list] 查询失败：', liu_err);
    return liu_fail(liu_res, '商品列表查询失败');
  }
};

// GET /api/liu_product/detail?id=
exports.liu_detail = async (liu_req, liu_res) => {
  const liu_id = liu_req.query.id;
  if (!liu_id) return liu_fail(liu_res, '缺少商品 id 参数');

  try {
    const liu_data = await liu_productModel.liu_getDetail(liu_id);
    if (!liu_data) return liu_fail(liu_res, '商品不存在', 404);
    return liu_ok(liu_res, liu_data);
  } catch (liu_err) {
    console.error('[liu_product.detail] 查询失败：', liu_err);
    return liu_fail(liu_res, '商品详情查询失败');
  }
};

// GET /api/liu_product/search?kw=&page=&size=
exports.liu_search = async (liu_req, liu_res) => {
  try {
    const liu_data = await liu_productModel.liu_search({
      kw: liu_req.query.kw,
      page: liu_req.query.page,
      size: liu_req.query.size
    });
    return liu_ok(liu_res, liu_data);
  } catch (liu_err) {
    console.error('[liu_product.search] 查询失败：', liu_err);
    return liu_fail(liu_res, '商品搜索失败');
  }
};

// GET /api/liu_product/hot?size=
exports.liu_hot = async (liu_req, liu_res) => {
  try {
    const liu_data = await liu_productModel.liu_getHot(liu_req.query.size);
    return liu_ok(liu_res, liu_data);
  } catch (liu_err) {
    console.error('[liu_product.hot] 查询失败：', liu_err);
    return liu_fail(liu_res, '热销商品查询失败');
  }
};

// GET /api/liu_category/list
exports.liu_categories = async (liu_req, liu_res) => {
  try {
    const liu_data = await liu_productModel.liu_getCategories();
    return liu_ok(liu_res, liu_data);
  } catch (liu_err) {
    console.error('[liu_category.list] 查询失败：', liu_err);
    return liu_fail(liu_res, '分类列表查询失败');
  }
};