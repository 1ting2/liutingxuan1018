/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录鉴权中间件（Bearer token）与管理员校验
 */
const liu_pool = require('../config/liutingxuan_db');
const { liu_verifyToken } = require('../utils/liutingxuan_token');

function liu_readToken(liu_req) {
  const liu_header = liu_req.headers.authorization || '';
  const liu_match = /^Bearer\s+(.+)$/i.exec(liu_header.trim());
  return liu_match ? liu_match[1] : '';
}

function liu_unauthorized(liu_res) {
  return liu_res.status(401).json({
    code: 401,
    msg: '未登录或登录已过期',
    data: null
  });
}

function liu_authRequired(liu_req, liu_res, liu_next) {
  const liu_payload = liu_verifyToken(liu_readToken(liu_req));
  if (!liu_payload) return liu_unauthorized(liu_res);
  liu_req.liu_user = liu_payload;
  liu_next();
}

async function liu_adminRequired(liu_req, liu_res, liu_next) {
  const liu_payload = liu_verifyToken(liu_readToken(liu_req));
  if (!liu_payload) return liu_unauthorized(liu_res);

  try {
    const [liu_rows] = await liu_pool.query(
      'SELECT liu_id, liu_phone, liu_nickname, liu_is_admin FROM liu_user WHERE liu_id = ? LIMIT 1',
      [liu_payload.liu_user_id]
    );
    if (!liu_rows.length || Number(liu_rows[0].liu_is_admin) !== 1) {
      return liu_res.status(401).json({
        code: 401,
        msg: '无管理员权限或未登录',
        data: null
      });
    }
    liu_req.liu_user = { ...liu_payload, ...liu_rows[0] };
    liu_next();
  } catch (liu_err) {
    console.error('[liu_adminRequired] 查询用户失败：', liu_err);
    return liu_res.status(500).json({
      code: 1,
      msg: '服务器内部错误',
      data: null
    });
  }
}

module.exports = { liu_authRequired, liu_adminRequired };