/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：收藏与浏览行为接口控制器
 */
const liu_pool = require('../config/liutingxuan_db');
const liu_favoriteModel = require('../models/liutingxuan_favorite_model');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');
const { liu_verifyToken } = require('../utils/liutingxuan_token');

function liu_readToken(liu_req) {
  const liu_header = liu_req.headers.authorization || '';
  const liu_match = /^Bearer\s+(.+)$/i.exec(liu_header.trim());
  return liu_match ? liu_match[1] : '';
}

async function liu_productExists(liu_productId) {
  const [liu_rows] = await liu_pool.query(
    'SELECT liu_id FROM liu_product WHERE liu_id = ? LIMIT 1',
    [parseInt(liu_productId, 10)]
  );
  return liu_rows.length > 0;
}

function liu_readProductId(liu_req) {
  const liu_raw = liu_req.body.liu_product_id !== undefined
    ? liu_req.body.liu_product_id
    : liu_req.query.liu_product_id;
  const liu_id = parseInt(liu_raw, 10);
  return Number.isFinite(liu_id) && liu_id > 0 ? liu_id : null;
}

// GET /api/liu_favorite/list
exports.liu_list = async (liu_req, liu_res) => {
  try {
    const liu_list = await liu_favoriteModel.liu_listByUser(liu_req.liu_user.liu_user_id);
    return liu_ok(liu_res, liu_list);
  } catch (liu_err) {
    console.error('[liu_favorite.list] 查询失败：', liu_err);
    return liu_fail(liu_res, '收藏列表查询失败');
  }
};

// POST /api/liu_favorite/toggle
exports.liu_toggle = async (liu_req, liu_res) => {
  const liu_productId = liu_readProductId(liu_req);
  if (!liu_productId) return liu_fail(liu_res, '缺少或非法的商品 id');

  try {
    if (!(await liu_productExists(liu_productId))) return liu_fail(liu_res, '商品不存在');

    const liu_userId = liu_req.liu_user.liu_user_id;
    const liu_exist = await liu_favoriteModel.liu_findOne(liu_userId, liu_productId);

    if (liu_exist) {
      await liu_favoriteModel.liu_remove(liu_userId, liu_productId);
      return liu_ok(liu_res, { liu_favorited: false }, '已取消收藏');
    }

    await liu_favoriteModel.liu_add(liu_userId, liu_productId);
    await liu_favoriteModel.liu_addBehavior(liu_userId, liu_productId, 2, 3);
    return liu_ok(liu_res, { liu_favorited: true }, '收藏成功');
  } catch (liu_err) {
    console.error('[liu_favorite.toggle] 操作失败：', liu_err);
    return liu_fail(liu_res, '收藏操作失败');
  }
};

// POST /api/liu_behavior/view（可选 token）
exports.liu_view = async (liu_req, liu_res) => {
  const liu_productId = liu_readProductId(liu_req);
  if (!liu_productId) return liu_fail(liu_res, '缺少或非法的商品 id');

  const liu_payload = liu_verifyToken(liu_readToken(liu_req));
  if (!liu_payload) {
    return liu_ok(liu_res, { liu_recorded: false }, '浏览行为已忽略（未登录）');
  }

  try {
    if (!(await liu_productExists(liu_productId))) return liu_fail(liu_res, '商品不存在');
    await liu_favoriteModel.liu_addBehavior(liu_payload.liu_user_id, liu_productId, 1, 1);
    return liu_ok(liu_res, { liu_recorded: true }, '浏览行为已记录');
  } catch (liu_err) {
    console.error('[liu_behavior.view] 写入失败：', liu_err);
    return liu_fail(liu_res, '浏览行为记录失败');
  }
};