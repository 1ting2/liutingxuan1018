/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：收藏与用户行为数据访问层，全部参数化查询
 */
const liu_pool = require('../config/liutingxuan_db');

const liu_FAVORITE_FIELDS = [
  'p.liu_id',
  'p.liu_category_id',
  'p.liu_title',
  'p.liu_subtitle',
  'p.liu_price',
  'p.liu_original_price',
  'p.liu_cover',
  'p.liu_sales',
  'p.liu_stock',
  'p.liu_tags',
  'p.liu_status',
  'c.liu_name AS liu_category_name',
  'f.liu_created_at AS liu_favorited_at'
].join(', ');

/**
 * 查询某用户收藏的商品列表
 * @param {number} liu_userId 用户 id
 */
async function liu_listByUser(liu_userId) {
  const [liu_list] = await liu_pool.query(
    'SELECT ' + liu_FAVORITE_FIELDS +
      ' FROM liu_favorite f' +
      ' JOIN liu_product p ON p.liu_id = f.liu_product_id' +
      ' LEFT JOIN liu_category c ON c.liu_id = p.liu_category_id' +
      ' WHERE f.liu_user_id = ? ORDER BY f.liu_id DESC',
    [parseInt(liu_userId, 10)]
  );
  return liu_list;
}

/**
 * 查询单条收藏记录
 * @param {number} liu_userId 用户 id
 * @param {number} liu_productId 商品 id
 */
async function liu_findOne(liu_userId, liu_productId) {
  const [liu_rows] = await liu_pool.query(
    'SELECT liu_id FROM liu_favorite WHERE liu_user_id = ? AND liu_product_id = ? LIMIT 1',
    [parseInt(liu_userId, 10), parseInt(liu_productId, 10)]
  );
  return liu_rows.length ? liu_rows[0] : null;
}

/**
 * 新增收藏
 * @param {number} liu_userId 用户 id
 * @param {number} liu_productId 商品 id
 */
async function liu_add(liu_userId, liu_productId) {
  const [liu_result] = await liu_pool.query(
    'INSERT INTO liu_favorite (liu_user_id, liu_product_id) VALUES (?, ?)',
    [parseInt(liu_userId, 10), parseInt(liu_productId, 10)]
  );
  return liu_result.insertId;
}

/**
 * 取消收藏
 * @param {number} liu_userId 用户 id
 * @param {number} liu_productId 商品 id
 */
async function liu_remove(liu_userId, liu_productId) {
  const [liu_result] = await liu_pool.query(
    'DELETE FROM liu_favorite WHERE liu_user_id = ? AND liu_product_id = ?',
    [parseInt(liu_userId, 10), parseInt(liu_productId, 10)]
  );
  return liu_result.affectedRows;
}

/**
 * 写入用户行为记录
 * @param {number} liu_userId 用户 id
 * @param {number} liu_productId 商品 id
 * @param {number} liu_type 行为类型：1 浏览 / 2 收藏
 * @param {number} liu_weight 权重
 */
async function liu_addBehavior(liu_userId, liu_productId, liu_type, liu_weight) {
  const [liu_result] = await liu_pool.query(
    'INSERT INTO liu_user_behavior (liu_user_id, liu_product_id, liu_behavior_type, liu_weight) VALUES (?, ?, ?, ?)',
    [parseInt(liu_userId, 10), parseInt(liu_productId, 10), parseInt(liu_type, 10), parseInt(liu_weight, 10)]
  );
  return liu_result.insertId;
}

module.exports = {
  liu_listByUser,
  liu_findOne,
  liu_add,
  liu_remove,
  liu_addBehavior
};