/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：商品与分类数据访问层，全部使用参数化查询
 */
const liu_pool = require('../config/liutingxuan_db');

const liu_LIST_FIELDS = [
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

const liu_DETAIL_FIELDS = [
  liu_LIST_FIELDS,
  'p.liu_images',
  'p.liu_detail'
].join(', ');

const liu_SORT_SQL = {
  sales: 'p.liu_sales DESC, p.liu_id DESC',
  price_asc: 'p.liu_price ASC, p.liu_id DESC',
  price_desc: 'p.liu_price DESC, p.liu_id DESC',
  new: 'p.liu_created_at DESC, p.liu_id DESC'
};

function liu_normalizePage(liu_page) {
  const liu_n = parseInt(liu_page, 10);
  return Number.isFinite(liu_n) && liu_n > 0 ? liu_n : 1;
}

function liu_normalizeSize(liu_size, liu_default = 10, liu_max = 100) {
  const liu_n = parseInt(liu_size, 10);
  if (!Number.isFinite(liu_n) || liu_n <= 0) return liu_default;
  return Math.min(liu_n, liu_max);
}

/**
 * 分页查询上架商品
 * @param {object} liu_params { page, size, liu_category_id, sort }
 */
async function liu_getList(liu_params = {}) {
  const liu_page = liu_normalizePage(liu_params.page);
  const liu_size = liu_normalizeSize(liu_params.size);
  const liu_offset = (liu_page - 1) * liu_size;
  const liu_sort = liu_SORT_SQL[liu_params.sort] || liu_SORT_SQL.sales;

  const liu_where = ['p.liu_status = 1'];
  const liu_values = [];
  if (liu_params.liu_category_id !== undefined && liu_params.liu_category_id !== null && liu_params.liu_category_id !== '') {
    liu_where.push('p.liu_category_id = ?');
    liu_values.push(parseInt(liu_params.liu_category_id, 10));
  }
  const liu_whereSql = 'WHERE ' + liu_where.join(' AND ');

  const [liu_countRows] = await liu_pool.query(
    'SELECT COUNT(*) AS liu_total FROM liu_product p ' + liu_whereSql,
    liu_values
  );

  const [liu_list] = await liu_pool.query(
    'SELECT ' + liu_LIST_FIELDS +
      ' FROM liu_product p LEFT JOIN liu_category c ON c.liu_id = p.liu_category_id ' +
      liu_whereSql +
      ' ORDER BY ' + liu_sort +
      ' LIMIT ? OFFSET ?',
    [...liu_values, liu_size, liu_offset]
  );

  return {
    liu_total: Number(liu_countRows[0].liu_total) || 0,
    liu_page: liu_page,
    liu_size: liu_size,
    liu_list: liu_list
  };
}

/**
 * 商品详情
 * @param {number} liu_id
 */
async function liu_getDetail(liu_id) {
  const liu_pid = parseInt(liu_id, 10);
  if (!Number.isFinite(liu_pid) || liu_pid <= 0) return null;

  const [liu_rows] = await liu_pool.query(
    'SELECT ' + liu_DETAIL_FIELDS +
      ' FROM liu_product p LEFT JOIN liu_category c ON c.liu_id = p.liu_category_id ' +
      ' WHERE p.liu_id = ? LIMIT 1',
    [liu_pid]
  );
  return liu_rows.length ? liu_rows[0] : null;
}

/**
 * 关键词搜索（标题/副标题/标签）
 * @param {object} liu_params { kw, page, size }
 */
async function liu_search(liu_params = {}) {
  const liu_kw = String(liu_params.kw || '').trim();
  const liu_page = liu_normalizePage(liu_params.page);
  const liu_size = liu_normalizeSize(liu_params.size);
  const liu_offset = (liu_page - 1) * liu_size;

  if (!liu_kw) {
    return { liu_total: 0, liu_page: liu_page, liu_size: liu_size, liu_list: [] };
  }

  const liu_like = '%' + liu_kw + '%';
  const liu_whereSql =
    'WHERE p.liu_status = 1 AND (p.liu_title LIKE ? OR p.liu_subtitle LIKE ? OR p.liu_tags LIKE ?)';
  const liu_values = [liu_like, liu_like, liu_like];

  const [liu_countRows] = await liu_pool.query(
    'SELECT COUNT(*) AS liu_total FROM liu_product p ' + liu_whereSql,
    liu_values
  );

  const [liu_list] = await liu_pool.query(
    'SELECT ' + liu_LIST_FIELDS +
      ' FROM liu_product p LEFT JOIN liu_category c ON c.liu_id = p.liu_category_id ' +
      liu_whereSql +
      ' ORDER BY p.liu_sales DESC, p.liu_id DESC LIMIT ? OFFSET ?',
    [...liu_values, liu_size, liu_offset]
  );

  return {
    liu_total: Number(liu_countRows[0].liu_total) || 0,
    liu_page: liu_page,
    liu_size: liu_size,
    liu_list: liu_list
  };
}

/**
 * 热销商品
 * @param {number} liu_size 条数
 */
async function liu_getHot(liu_size = 8) {
  const liu_limit = liu_normalizeSize(liu_size, 8, 50);
  const [liu_list] = await liu_pool.query(
    'SELECT ' + liu_LIST_FIELDS +
      ' FROM liu_product p LEFT JOIN liu_category c ON c.liu_id = p.liu_category_id ' +
      ' WHERE p.liu_status = 1 ORDER BY p.liu_sales DESC, p.liu_id DESC LIMIT ?',
    [liu_limit]
  );
  return liu_list;
}

/**
 * 分类列表
 */
async function liu_getCategories() {
  const [liu_list] = await liu_pool.query(
    'SELECT liu_id, liu_name, liu_icon, liu_sort, liu_created_at FROM liu_category ORDER BY liu_sort ASC, liu_id ASC'
  );
  return liu_list;
}

module.exports = {
  liu_getList,
  liu_getDetail,
  liu_search,
  liu_getHot,
  liu_getCategories
};