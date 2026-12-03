/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台分类管理接口控制器
 */
const liu_categoryModel = require('../models/liutingxuan_admin_category_model');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');

function liu_toText(liu_val) {
  return liu_val === undefined || liu_val === null ? '' : String(liu_val).trim();
}

function liu_toSort(liu_val) {
  const liu_n = parseInt(liu_val, 10);
  return Number.isFinite(liu_n) ? liu_n : 0;
}

// GET /api/liu_admin/categories?kw=&page=&size=
exports.liu_list = async (liu_req, liu_res) => {
  try {
    const liu_data = await liu_categoryModel.liu_list({
      kw: liu_req.query.kw,
      page: liu_req.query.page,
      size: liu_req.query.size
    });
    return liu_ok(liu_res, liu_data);
  } catch (liu_err) {
    console.error('[liu_admin.categories.list] 查询失败：', liu_err);
    return liu_fail(liu_res, '分类列表查询失败');
  }
};

// POST /api/liu_admin/categories
exports.liu_create = async (liu_req, liu_res) => {
  const liu_name = liu_toText(liu_req.body.liu_name);
  if (!liu_name) return liu_fail(liu_res, '分类名称不能为空');

  try {
    const liu_newId = await liu_categoryModel.liu_create({
      liu_name: liu_name,
      liu_icon: liu_toText(liu_req.body.liu_icon) || null,
      liu_sort: liu_toSort(liu_req.body.liu_sort)
    });
    const liu_category = await liu_categoryModel.liu_findById(liu_newId);
    return liu_ok(liu_res, liu_category, '分类新增成功');
  } catch (liu_err) {
    console.error('[liu_admin.categories.create] 新增失败：', liu_err);
    return liu_fail(liu_res, '分类新增失败');
  }
};

// PUT /api/liu_admin/categories/:id
exports.liu_update = async (liu_req, liu_res) => {
  const liu_id = parseInt(liu_req.params.id, 10);
  if (!Number.isInteger(liu_id) || liu_id <= 0) return liu_fail(liu_res, '非法的分类 id');

  try {
    const liu_exist = await liu_categoryModel.liu_findById(liu_id);
    if (!liu_exist) return liu_fail(liu_res, '分类不存在');

    const liu_body = liu_req.body || {};
    const liu_data = {};
    if (liu_body.liu_name !== undefined) {
      const liu_name = liu_toText(liu_body.liu_name);
      if (!liu_name) return liu_fail(liu_res, '分类名称不能为空');
      liu_data.liu_name = liu_name;
    }
    if (liu_body.liu_icon !== undefined) liu_data.liu_icon = liu_toText(liu_body.liu_icon) || null;
    if (liu_body.liu_sort !== undefined) liu_data.liu_sort = liu_toSort(liu_body.liu_sort);

    if (!Object.keys(liu_data).length) return liu_fail(liu_res, '没有可更新的字段');

    await liu_categoryModel.liu_update(liu_id, liu_data);
    const liu_category = await liu_categoryModel.liu_findById(liu_id);
    return liu_ok(liu_res, liu_category, '分类更新成功');
  } catch (liu_err) {
    console.error('[liu_admin.categories.update] 更新失败：', liu_err);
    return liu_fail(liu_res, '分类更新失败');
  }
};

// DELETE /api/liu_admin/categories/:id
exports.liu_remove = async (liu_req, liu_res) => {
  const liu_id = parseInt(liu_req.params.id, 10);
  if (!Number.isInteger(liu_id) || liu_id <= 0) return liu_fail(liu_res, '非法的分类 id');

  try {
    const liu_exist = await liu_categoryModel.liu_findById(liu_id);
    if (!liu_exist) return liu_fail(liu_res, '分类不存在');

    const liu_count = await liu_categoryModel.liu_countProducts(liu_id);
    if (liu_count > 0) return liu_fail(liu_res, '该分类下存在商品，无法删除');

    await liu_categoryModel.liu_remove(liu_id);
    return liu_ok(liu_res, { liu_id: liu_id }, '分类删除成功');
  } catch (liu_err) {
    console.error('[liu_admin.categories.remove] 删除失败：', liu_err);
    return liu_fail(liu_res, '分类删除失败');
  }
};