/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台分类管理数据访问层，全部参数化查询
 */
const liu_pool = require('../config/liutingxuan_db');

function liu_page(liu_val) {
  const liu_n = parseInt(liu_val, 10);
  return Number.isFinite(liu_n) && liu_n > 0 ? liu_n : 1;
}

function liu_size(liu_val, liu_default = 10, liu_max = 100) {
  const liu_n = parseInt(liu_val, 10);
  if (!Number.isFinite(liu_n) || liu_n <= 0) return liu_default;
  return Math.min(liu_n, liu_max);
}

/**
 * 分页查询分类（名称模糊搜索）
 * @param {object} liu_params { kw, page, size }
 */
async function liu_list(liu_params = {}) {
  const liu_kw = String(liu_params.kw || '').trim();
  const liu_pageNo = liu_page(liu_params.page);
  const liu_pageSize = liu_size(liu_params.size);
  const liu_offset = (liu_pageNo - 1) * liu_pageSize;

  const liu_where = [];
  const liu_values = [];
  if (liu_kw) {
    liu_where.push('liu_name LIKE ?');
    liu_values.push('%' + liu_kw + '%');
  }
  const liu_whereSql = liu_where.length ? ' WHERE ' + liu_where.join(' AND ') : '';

  const [liu_countRows] = await liu_pool.query(
    'SELECT COUNT(*) AS liu_total FROM liu_category' + liu_whereSql,
    liu_values
  );
  const [liu_listRows] = await liu_pool.query(
    'SELECT liu_id, liu_name, liu_icon, liu_sort, liu_created_at FROM liu_category' +
      liu_whereSql + ' ORDER BY liu_sort ASC, liu_id ASC LIMIT ? OFFSET ?',
    [...liu_values, liu_pageSize, liu_offset]
  );

  return {
    liu_total: Number(liu_countRows[0].liu_total) || 0,
    liu_page: liu_pageNo,
    liu_size: liu_pageSize,
    liu_list: liu_listRows
  };
}

/**
 * 按 id 查询分类
 * @param {number} liu_id
 */
async function liu_findById(liu_id) {
  const [liu_rows] = await liu_pool.query(
    'SELECT liu_id, liu_name, liu_icon, liu_sort, liu_created_at FROM liu_category WHERE liu_id = ? LIMIT 1',
    [parseInt(liu_id, 10)]
  );
  return liu_rows.length ? liu_rows[0] : null;
}

/**
 * 新增分类
 * @param {object} liu_data { liu_name, liu_icon, liu_sort }
 */
async function liu_create(liu_data) {
  const [liu_result] = await liu_pool.query(
    'INSERT INTO liu_category (liu_name, liu_icon, liu_sort) VALUES (?, ?, ?)',
    [liu_data.liu_name, liu_data.liu_icon, liu_data.liu_sort]
  );
  return liu_result.insertId;
}

/**
 * 更新分类（名称/图标/排序）
 * @param {number} liu_id
 * @param {object} liu_data
 */
async function liu_update(liu_id, liu_data) {
  const liu_sets = [];
  const liu_values = [];
  for (const liu_key of ['liu_name', 'liu_icon', 'liu_sort']) {
    if (Object.prototype.hasOwnProperty.call(liu_data, liu_key)) {
      liu_sets.push(liu_key + ' = ?');
      liu_values.push(liu_data[liu_key]);
    }
  }
  if (!liu_sets.length) return 0;
  liu_values.push(parseInt(liu_id, 10));
  const [liu_result] = await liu_pool.query(
    'UPDATE liu_category SET ' + liu_sets.join(', ') + ' WHERE liu_id = ?',
    liu_values
  );
  return liu_result.affectedRows;
}

/**
 * 统计分类下商品数量
 * @param {number} liu_categoryId
 */
async function liu_countProducts(liu_categoryId) {
  const [liu_rows] = await liu_pool.query(
    'SELECT COUNT(*) AS liu_total FROM liu_product WHERE liu_category_id = ?',
    [parseInt(liu_categoryId, 10)]
  );
  return Number(liu_rows[0].liu_total) || 0;
}

/**
 * 删除分类
 * @param {number} liu_id
 */
async function liu_remove(liu_id) {
  const [liu_result] = await liu_pool.query(
    'DELETE FROM liu_category WHERE liu_id = ?',
    [parseInt(liu_id, 10)]
  );
  return liu_result.affectedRows;
}

module.exports = {
  liu_list,
  liu_findById,
  liu_create,
  liu_update,
  liu_countProducts,
  liu_remove
};