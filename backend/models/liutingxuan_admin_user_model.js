/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台用户管理数据访问层，全部参数化查询
 */
const liu_pool = require('../config/liutingxuan_db');

const liu_FIELDS = 'liu_id, liu_phone, liu_nickname, liu_avatar, liu_is_admin, liu_created_at';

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
 * 分页查询用户（手机号/昵称模糊搜索，不含密码）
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
    liu_where.push('(liu_phone LIKE ? OR liu_nickname LIKE ?)');
    const liu_like = '%' + liu_kw + '%';
    liu_values.push(liu_like, liu_like);
  }
  const liu_whereSql = liu_where.length ? ' WHERE ' + liu_where.join(' AND ') : '';

  const [liu_countRows] = await liu_pool.query(
    'SELECT COUNT(*) AS liu_total FROM liu_user' + liu_whereSql,
    liu_values
  );
  const [liu_listRows] = await liu_pool.query(
    'SELECT ' + liu_FIELDS + ' FROM liu_user' + liu_whereSql +
      ' ORDER BY liu_id ASC LIMIT ? OFFSET ?',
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
 * 按手机号查询用户（不含密码）
 * @param {string} liu_phone
 */
async function liu_findByPhone(liu_phone) {
  const [liu_rows] = await liu_pool.query(
    'SELECT ' + liu_FIELDS + ' FROM liu_user WHERE liu_phone = ? LIMIT 1',
    [String(liu_phone)]
  );
  return liu_rows.length ? liu_rows[0] : null;
}

/**
 * 新增用户，返回新用户 id
 * @param {object} liu_data { liu_phone, liu_nickname, liu_password_hash, liu_is_admin }
 */
async function liu_create(liu_data) {
  const [liu_result] = await liu_pool.query(
    'INSERT INTO liu_user (liu_phone, liu_nickname, liu_password_hash, liu_is_admin) VALUES (?, ?, ?, ?)',
    [
      String(liu_data.liu_phone),
      String(liu_data.liu_nickname),
      String(liu_data.liu_password_hash),
      Number(liu_data.liu_is_admin) === 1 ? 1 : 0
    ]
  );
  return liu_result.insertId;
}

/**
 * 按 id 查询用户（不含密码）
 * @param {number} liu_id
 */
async function liu_findById(liu_id) {
  const [liu_rows] = await liu_pool.query(
    'SELECT ' + liu_FIELDS + ' FROM liu_user WHERE liu_id = ? LIMIT 1',
    [parseInt(liu_id, 10)]
  );
  return liu_rows.length ? liu_rows[0] : null;
}

/**
 * 更新用户（仅昵称、是否管理员）
 * @param {number} liu_id
 * @param {object} liu_data
 */
async function liu_update(liu_id, liu_data) {
  const liu_sets = [];
  const liu_values = [];
  for (const liu_key of ['liu_nickname', 'liu_is_admin']) {
    if (Object.prototype.hasOwnProperty.call(liu_data, liu_key)) {
      liu_sets.push(liu_key + ' = ?');
      liu_values.push(liu_data[liu_key]);
    }
  }
  if (!liu_sets.length) return 0;
  liu_values.push(parseInt(liu_id, 10));
  const [liu_result] = await liu_pool.query(
    'UPDATE liu_user SET ' + liu_sets.join(', ') + ' WHERE liu_id = ?',
    liu_values
  );
  return liu_result.affectedRows;
}

/**
 * 统计管理员数量
 */
async function liu_countAdmins() {
  const [liu_rows] = await liu_pool.query(
    'SELECT COUNT(*) AS liu_total FROM liu_user WHERE liu_is_admin = 1'
  );
  return Number(liu_rows[0].liu_total) || 0;
}

/**
 * 删除用户：事务内先删关联收藏与行为记录，避免外键报错
 * @param {number} liu_id
 */
async function liu_remove(liu_id) {
  const liu_conn = await liu_pool.getConnection();
  try {
    await liu_conn.beginTransaction();
    await liu_conn.query('DELETE FROM liu_favorite WHERE liu_user_id = ?', [parseInt(liu_id, 10)]);
    await liu_conn.query('DELETE FROM liu_user_behavior WHERE liu_user_id = ?', [parseInt(liu_id, 10)]);
    const [liu_result] = await liu_conn.query('DELETE FROM liu_user WHERE liu_id = ?', [parseInt(liu_id, 10)]);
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
  liu_findByPhone,
  liu_create,
  liu_findById,
  liu_update,
  liu_countAdmins,
  liu_remove
};