/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Item-CF 猜你喜欢服务（用户行为评分矩阵 + 余弦相似度 + 加权 TopN，纯 JS 实现）
 */
const liu_pool = require('../config/liutingxuan_db');
const liu_productModel = require('../models/liutingxuan_product_model');

const liu_TOP_K = 10;

const liu_ITEM_FIELDS = [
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
  'p.liu_created_at',
  'c.liu_name AS liu_category_name'
].join(', ');

/**
 * 读取用户行为，构建“商品-用户”评分矩阵（同一用户对同一商品取最高权重）
 * @returns {Promise<Map<number, Map<number, number>>>} 商品 id -> (用户 id -> 权重)
 */
async function liu_buildItemUserMatrix() {
  const [liu_rows] = await liu_pool.query(
    'SELECT liu_user_id, liu_product_id, MAX(liu_weight) AS liu_weight' +
      ' FROM liu_user_behavior GROUP BY liu_user_id, liu_product_id'
  );

  const liu_matrix = new Map();
  liu_rows.forEach((liu_row) => {
    const liu_productId = Number(liu_row.liu_product_id);
    const liu_userId = Number(liu_row.liu_user_id);
    const liu_weight = Number(liu_row.liu_weight) || 0;
    if (!liu_productId || !liu_userId || liu_weight <= 0) return;
    if (!liu_matrix.has(liu_productId)) liu_matrix.set(liu_productId, new Map());
    liu_matrix.get(liu_productId).set(liu_userId, liu_weight);
  });
  return liu_matrix;
}

/**
 * 查询全部上架商品，便于按 id 合并推荐结果
 * @returns {Promise<Map<number, object>>}
 */
async function liu_loadProductMap() {
  const [liu_rows] = await liu_pool.query(
    'SELECT ' + liu_ITEM_FIELDS +
      ' FROM liu_product p LEFT JOIN liu_category c ON c.liu_id = p.liu_category_id' +
      ' WHERE p.liu_status = 1'
  );
  const liu_map = new Map();
  liu_rows.forEach((liu_row) => liu_map.set(Number(liu_row.liu_id), liu_row));
  return liu_map;
}

/**
 * Item-CF 推荐：已行为商品 -> 最相似 K=10 商品 -> 过滤已看过 -> 相似度加权取 TopN
 * @param {number} liu_userId 目标用户 id
 * @param {number} liu_size 返回条数
 * @returns {Promise<object[]>}
 */
async function liu_getCFItems(liu_userId, liu_size) {
  const liu_matrix = await liu_buildItemUserMatrix();

  // 目标用户已有行为：商品 id -> 权重
  const liu_seen = new Map();
  liu_matrix.forEach((liu_users, liu_productId) => {
    const liu_weight = liu_users.get(Number(liu_userId));
    if (liu_weight) liu_seen.set(liu_productId, liu_weight);
  });
  if (!liu_seen.size) return [];

  const liu_productMap = await liu_loadProductMap();
  const liu_norms = new Map();
  liu_matrix.forEach((liu_users, liu_productId) => {
    let liu_norm = 0;
    liu_users.forEach((liu_weight) => {
      liu_norm += liu_weight * liu_weight;
    });
    liu_norms.set(liu_productId, Math.sqrt(liu_norm));
  });

  const liu_scores = new Map();
  liu_seen.forEach((liu_seenWeight, liu_seenId) => {
    const liu_seenUsers = liu_matrix.get(liu_seenId);
    if (!liu_seenUsers) return;

    // 当前已行为商品与其他商品的相似度
    const liu_sims = [];
    liu_matrix.forEach((liu_otherUsers, liu_otherId) => {
      if (liu_otherId === liu_seenId || liu_seen.has(liu_otherId)) return;
      if (!liu_productMap.has(liu_otherId)) return;

      let liu_dot = 0;
      liu_seenUsers.forEach((liu_w1, liu_uid) => {
        const liu_w2 = liu_otherUsers.get(liu_uid);
        if (liu_w2) liu_dot += liu_w1 * liu_w2;
      });
      const liu_sim = liu_dot / (liu_norms.get(liu_seenId) * liu_norms.get(liu_otherId));
      if (liu_sim > 0) liu_sims.push({ liu_productId: liu_otherId, liu_sim: liu_sim });
    });

    // 每个已行为商品仅取最相似的前 K 个
    liu_sims.sort((liu_a, liu_b) => liu_b.liu_sim - liu_a.liu_sim);
    liu_sims.slice(0, liu_TOP_K).forEach((liu_item) => {
      const liu_prev = liu_scores.get(liu_item.liu_productId) || 0;
      liu_scores.set(liu_item.liu_productId, liu_prev + liu_item.liu_sim * liu_seenWeight);
    });
  });

  return [...liu_scores.entries()]
    .filter(([liu_productId, liu_score]) => liu_score > 0 && !liu_seen.has(liu_productId) && liu_productMap.has(liu_productId))
    .sort((liu_a, liu_b) => liu_b[1] - liu_a[1])
    .slice(0, liu_size)
    .map(([liu_productId]) => liu_productMap.get(liu_productId));
}

/**
 * 统一推荐入口：登录用户且有行为时走 CF，否则热销兜底
 * @param {number|null} liu_userId
 * @param {number} liu_size
 * @returns {Promise<{liu_items: object[], liu_source: string}>}
 */
async function liu_getRecommendations(liu_userId, liu_size = 6) {
  if (liu_userId) {
    const liu_cfItems = await liu_getCFItems(liu_userId, liu_size);
    if (liu_cfItems.length) {
      return { liu_items: liu_cfItems, liu_source: 'cf' };
    }
  }
  const liu_hotItems = await liu_productModel.liu_getHot(liu_size);
  return { liu_items: liu_hotItems, liu_source: 'hot' };
}

module.exports = {
  liu_getRecommendations,
  liu_getCFItems
};