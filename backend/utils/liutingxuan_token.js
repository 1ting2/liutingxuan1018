/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：HMAC-SHA256 无状态 token 签发与校验
 * token 格式：base64url(JSON{liu_user_id,liu_exp}) + '.' + base64url(签名)
 */
const crypto = require('crypto');

const liu_SECRET = () => process.env.TOKEN_SECRET || 'liu-default-token-secret';
const liu_DEFAULT_DAYS = 7;

function liu_toBase64Url(liu_input) {
  return Buffer.from(liu_input).toString('base64url');
}

function liu_hmac(liu_body) {
  return crypto.createHmac('sha256', liu_SECRET()).update(liu_body).digest('base64url');
}

/**
 * 签发 token
 * @param {number} liu_userId 用户 id
 * @param {number} liu_days 有效天数，默认 7 天
 */
function liu_signToken(liu_userId, liu_days = liu_DEFAULT_DAYS) {
  const liu_payload = {
    liu_user_id: Number(liu_userId),
    liu_exp: Date.now() + Number(liu_days) * 24 * 60 * 60 * 1000
  };
  const liu_body = liu_toBase64Url(JSON.stringify(liu_payload));
  return liu_body + '.' + liu_hmac(liu_body);
}

/**
 * 校验 token，签名错误或已过期返回 null
 * @param {string} liu_token
 */
function liu_verifyToken(liu_token) {
  if (!liu_token || typeof liu_token !== 'string') return null;
  const liu_parts = liu_token.split('.');
  if (liu_parts.length !== 2) return null;

  const liu_body = liu_parts[0];
  const liu_sign = Buffer.from(liu_parts[1]);
  const liu_expect = Buffer.from(liu_hmac(liu_body));
  if (liu_sign.length !== liu_expect.length) return null;
  if (!crypto.timingSafeEqual(liu_sign, liu_expect)) return null;

  try {
    const liu_payload = JSON.parse(Buffer.from(liu_body, 'base64url').toString('utf8'));
    if (!liu_payload || !liu_payload.liu_user_id || !liu_payload.liu_exp) return null;
    if (Date.now() > Number(liu_payload.liu_exp)) return null;
    return liu_payload;
  } catch (liu_err) {
    return null;
  }
}

module.exports = { liu_signToken, liu_verifyToken };