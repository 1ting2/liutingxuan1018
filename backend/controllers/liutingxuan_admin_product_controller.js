/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台商品管理接口控制器
 */
const liu_productModel = require('../models/liutingxuan_admin_product_model');
const liu_categoryModel = require('../models/liutingxuan_admin_category_model');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');

function liu_toText(liu_val) {
  return liu_val === undefined || liu_val === null ? '' : String(liu_val).trim();
}

function liu_toNumber(liu_val) {
  if (liu_val === undefined || liu_val === null || liu_val === '') return null;
  const liu_n = Number(liu_val);
  return Number.isFinite(liu_n) ? liu_n : null;
}

// GET /api/liu_admin/products?kw=&page=&size=
exports.liu_list = async (liu_req, liu_res) => {
  try {
    const liu_data = await liu_productModel.liu_list({
      kw: liu_req.query.kw,
      page: liu_req.query.page,
      size: liu_req.query.size
    });
    return liu_ok(liu_res, liu_data);
  } catch (liu_err) {
    console.error('[liu_admin.products.list] 查询失败：', liu_err);
    return liu_fail(liu_res, '商品列表查询失败');
  }
};

// POST /api/liu_admin/products
exports.liu_create = async (liu_req, liu_res) => {
  const liu_title = liu_toText(liu_req.body.liu_title);
  const liu_price = liu_toNumber(liu_req.body.liu_price);
  const liu_categoryId = liu_toNumber(liu_req.body.liu_category_id);

  if (!liu_title) return liu_fail(liu_res, '商品标题不能为空');
  if (liu_price === null || liu_price < 0) return liu_fail(liu_res, '商品价格不合法');
  if (!Number.isInteger(liu_categoryId) || liu_categoryId <= 0) return liu_fail(liu_res, '缺少或非法的分类 id');

  try {
    const liu_category = await liu_categoryModel.liu_findById(liu_categoryId);
    if (!liu_category) return liu_fail(liu_res, '分类不存在');

    const liu_stock = liu_toNumber(liu_req.body.liu_stock);
    const liu_sales = liu_toNumber(liu_req.body.liu_sales);
    const liu_status = liu_toNumber(liu_req.body.liu_status);

    const liu_newId = await liu_productModel.liu_create({
      liu_category_id: liu_categoryId,
      liu_title: liu_title,
      liu_subtitle: liu_toText(liu_req.body.liu_subtitle) || null,
      liu_price: liu_price,
      liu_original_price: liu_toNumber(liu_req.body.liu_original_price),
      liu_cover: liu_toText(liu_req.body.liu_cover) || null,
      liu_images: liu_toText(liu_req.body.liu_images) || null,
      liu_detail: liu_toText(liu_req.body.liu_detail) || null,
      liu_sales: liu_sales === null ? 0 : Math.max(0, Math.trunc(liu_sales)),
      liu_stock: liu_stock === null ? 999 : Math.max(0, Math.trunc(liu_stock)),
      liu_tags: liu_toText(liu_req.body.liu_tags) || null,
      liu_status: liu_status === 0 ? 0 : 1
    });

    const liu_product = await liu_productModel.liu_findById(liu_newId);
    return liu_ok(liu_res, liu_product, '商品新增成功');
  } catch (liu_err) {
    console.error('[liu_admin.products.create] 新增失败：', liu_err);
    return liu_fail(liu_res, '商品新增失败');
  }
};

// PUT /api/liu_admin/products/:id
exports.liu_update = async (liu_req, liu_res) => {
  const liu_id = parseInt(liu_req.params.id, 10);
  if (!Number.isInteger(liu_id) || liu_id <= 0) return liu_fail(liu_res, '非法的商品 id');

  try {
    const liu_exist = await liu_productModel.liu_findById(liu_id);
    if (!liu_exist) return liu_fail(liu_res, '商品不存在');

    const liu_data = {};
    const liu_body = liu_req.body || {};

    if (liu_body.liu_title !== undefined) {
      const liu_title = liu_toText(liu_body.liu_title);
      if (!liu_title) return liu_fail(liu_res, '商品标题不能为空');
      liu_data.liu_title = liu_title;
    }
    if (liu_body.liu_price !== undefined) {
      const liu_price = liu_toNumber(liu_body.liu_price);
      if (liu_price === null || liu_price < 0) return liu_fail(liu_res, '商品价格不合法');
      liu_data.liu_price = liu_price;
    }
    if (liu_body.liu_category_id !== undefined) {
      const liu_categoryId = liu_toNumber(liu_body.liu_category_id);
      if (!Number.isInteger(liu_categoryId) || liu_categoryId <= 0) return liu_fail(liu_res, '非法的分类 id');
      const liu_category = await liu_categoryModel.liu_findById(liu_categoryId);
      if (!liu_category) return liu_fail(liu_res, '分类不存在');
      liu_data.liu_category_id = liu_categoryId;
    }
    for (const liu_key of ['liu_subtitle', 'liu_cover', 'liu_images', 'liu_detail', 'liu_tags']) {
      if (liu_body[liu_key] !== undefined) liu_data[liu_key] = liu_toText(liu_body[liu_key]) || null;
    }
    if (liu_body.liu_original_price !== undefined) {
      const liu_originalPrice = liu_toNumber(liu_body.liu_original_price);
      liu_data.liu_original_price = liu_originalPrice === null ? null : Math.max(0, liu_originalPrice);
    }
    for (const liu_key of ['liu_sales', 'liu_stock']) {
      if (liu_body[liu_key] !== undefined) {
        const liu_num = liu_toNumber(liu_body[liu_key]);
        if (liu_num === null) return liu_fail(liu_res, liu_key + ' 不合法');
        liu_data[liu_key] = Math.max(0, Math.trunc(liu_num));
      }
    }
    if (liu_body.liu_status !== undefined) {
      const liu_status = liu_toNumber(liu_body.liu_status);
      if (liu_status !== 0 && liu_status !== 1) return liu_fail(liu_res, '商品状态仅允许 0 或 1');
      liu_data.liu_status = liu_status;
    }

    if (!Object.keys(liu_data).length) return liu_fail(liu_res, '没有可更新的字段');

    await liu_productModel.liu_update(liu_id, liu_data);
    const liu_product = await liu_productModel.liu_findById(liu_id);
    return liu_ok(liu_res, liu_product, '商品更新成功');
  } catch (liu_err) {
    console.error('[liu_admin.products.update] 更新失败：', liu_err);
    return liu_fail(liu_res, '商品更新失败');
  }
};

// DELETE /api/liu_admin/products/:id
exports.liu_remove = async (liu_req, liu_res) => {
  const liu_id = parseInt(liu_req.params.id, 10);
  if (!Number.isInteger(liu_id) || liu_id <= 0) return liu_fail(liu_res, '非法的商品 id');

  try {
    const liu_exist = await liu_productModel.liu_findById(liu_id);
    if (!liu_exist) return liu_fail(liu_res, '商品不存在');

    await liu_productModel.liu_remove(liu_id);
    return liu_ok(liu_res, { liu_id: liu_id }, '商品删除成功');
  } catch (liu_err) {
    console.error('[liu_admin.products.remove] 删除失败：', liu_err);
    return liu_fail(liu_res, '商品删除失败');
  }
};