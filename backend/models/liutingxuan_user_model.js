/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户数据访问层（注册、登录查询、按 id 查询），全部参数化查询
 */
const liu_pool = require('../config/liutingxuan_db');

const liu_PUBLIC_FIELDS = 'liu_id, liu_phone, liu_nickname, liu_avatar, liu_is_admin, liu_created_at';

/**
 * 按手机号查询用户（含密码哈希，仅供登录校验内部使用）
 * @param {string} liu_phone 手机号
 */
async function liu_findByPhone(liu_phone) {
  const [liu_rows] = await liu_pool.query(
    'SELECT liu_id, liu_phone, liu_nickname, liu_avatar, liu_is_admin, liu_password_hash, liu_created_at FROM liu_user WHERE liu_phone = ? LIMIT 1',
    [String(liu_phone)]
  );
  return liu_rows.length ? liu_rows[0] : null;
}

/**
 * 按 id 查询用户（不含密码哈希）
 * @param {number} liu_id 用户 id
 */
async function liu_findById(liu_id) {
  const [liu_rows] = await liu_pool.query(
    'SELECT ' + liu_PUBLIC_FIELDS + ' FROM liu_user WHERE liu_id = ? LIMIT 1',
    [parseInt(liu_id, 10)]
  );
  return liu_rows.length ? liu_rows[0] : null;
}

/**
 * 创建用户，返回新用户 id
 * @param {object} liu_data { liu_phone, liu_password_hash, liu_nickname }
 */
async function liu_createUser(liu_data) {
  const [liu_result] = await liu_pool.query(
    'INSERT INTO liu_user (liu_phone, liu_password_hash, liu_nickname, liu_is_admin) VALUES (?, ?, ?, 0)',
    [String(liu_data.liu_phone), String(liu_data.liu_password_hash), String(liu_data.liu_nickname)]
  );
  return liu_result.insertId;
}

module.exports = {
  liu_findByPhone,
  liu_findById,
  liu_createUser
};