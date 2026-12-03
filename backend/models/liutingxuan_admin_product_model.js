/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台商品管理数据访问层，全部参数化查询
 */
const liu_pool = require('../config/liutingxuan_db');

const liu_FIELDS = [
  'p.liu_id',
  'p.liu_category_id',
  'p.liu_title',
  'p.liu_subtitle',
  'p.liu_price',
  'p.liu_original_price',
  'p.liu_cover',
  'p.liu_images',
  'p.liu_detail',
  'p.liu_sales',
  'p.liu_stock',
  'p.liu_tags',
  'p.liu_status',
  'p.liu_created_at',
  'c.liu_name AS liu_category_name'
].join(', ');

const liu_UPDATABLE = [
  'liu_category_id',
  'liu_title',
  'liu_subtitle',
  'liu_price',
  'liu_original_price',
  'liu_cover',
  'liu_images',
  'liu_detail',
  'liu_sales',
  'liu_stock',
  'liu_tags',
  'liu_status'
];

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
 * 分页查询商品（标题/标签模糊搜索，含分类名，不区分上下架）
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
    liu_where.push('(p.liu_title LIKE ? OR p.liu_tags LIKE ?)');
    const liu_like = '%' + liu_kw + '%';
    liu_values.push(liu_like, liu_like);
  }
  const liu_whereSql = liu_where.length ? ' WHERE ' + liu_where.join(' AND ') : '';

  const [liu_countRows] = await liu_pool.query(
    'SELECT COUNT(*) AS liu_total FROM liu_product p' + liu_whereSql,
    liu_values
  );
  const [liu_listRows] = await liu_pool.query(
    'SELECT ' + liu_FIELDS +
      ' FROM liu_product p LEFT JOIN liu_category c ON c.liu_id = p.liu_category_id' +
      liu_whereSql +
      ' ORDER BY p.liu_id DESC LIMIT ? OFFSET ?',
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
 * 按 id 查询商品（含分类名）
 * @param {number} liu_id
 */
async function liu_findById(liu_id) {
  const [liu_rows] = await liu_pool.query(
    'SELECT ' + liu_FIELDS +
      ' FROM liu_product p LEFT JOIN liu_category c ON c.liu_id = p.liu_category_id' +
      ' WHERE p.liu_id = ? LIMIT 1',
    [parseInt(liu_id, 10)]
  );
  return liu_rows.length ? liu_rows[0] : null;
}

/**
 * 新增商品
 * @param {object} liu_data 已校验的商品字段
 */
async function liu_create(liu_data) {
  const [liu_result] = await liu_pool.query(
    'INSERT INTO liu_product (liu_category_id, liu_title, liu_subtitle, liu_price, liu_original_price,' +
      ' liu_cover, liu_images, liu_detail, liu_sales, liu_stock, liu_tags, liu_status)' +
      ' VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      liu_data.liu_category_id,
      liu_data.liu_title,
      liu_data.liu_subtitle,
      liu_data.liu_price,
      liu_data.liu_original_price,
      liu_data.liu_cover,
      liu_data.liu_images,
      liu_data.liu_detail,
      liu_data.liu_sales,
      liu_data.liu_stock,
      liu_data.liu_tags,
      liu_data.liu_status
    ]
  );
  return liu_result.insertId;
}

/**
 * 更新商品（仅白名单字段）
 * @param {number} liu_id 商品 id
 * @param {object} liu_data 已校验的字段集合
 */
async function liu_update(liu_id, liu_data) {
  const liu_sets = [];
  const liu_values = [];
  for (const liu_key of liu_UPDATABLE) {
    if (Object.prototype.hasOwnProperty.call(liu_data, liu_key)) {
      liu_sets.push(liu_key + ' = ?');
      liu_values.push(liu_data[liu_key]);
    }
  }
  if (!liu_sets.length) return 0;
  liu_values.push(parseInt(liu_id, 10));
  const [liu_result] = await liu_pool.query(
    'UPDATE liu_product SET ' + liu_sets.join(', ') + ' WHERE liu_id = ?',
    liu_values
  );
  return liu_result.affectedRows;
}

/**
 * 物理删除商品：事务内先删关联收藏与行为记录，避免外键报错
 * @param {number} liu_id 商品 id
 */
async function liu_remove(liu_id) {
  const liu_conn = await liu_pool.getConnection();
  try {
    await liu_conn.beginTransaction();
    await liu_conn.query('DELETE FROM liu_favorite WHERE liu_product_id = ?', [parseInt(liu_id, 10)]);
    await liu_conn.query('DELETE FROM liu_user_behavior WHERE liu_product_id = ?', [parseInt(liu_id, 10)]);
    const [liu_result] = await liu_conn.query('DELETE FROM liu_product WHERE liu_id = ?', [parseInt(liu_id, 10)]);
    await liu_conn.commit();
    return liu_result.affectedRows;
  } catch (liu_err) {
    await liu_conn.rollback();
    throw liu_err;
  } finally {
    liu_conn.release();
  }
}

module.exports = {
  liu_list,
  liu_findById,
  liu_create,
  liu_update,
  liu_remove
};