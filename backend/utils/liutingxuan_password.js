/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：scrypt 密码哈希与校验，格式 liu_scrypt$saltHex$hashHex
 */
const crypto = require('crypto');

const liu_SALT_BYTES = 16;
const liu_KEY_LEN = 64;
const liu_PREFIX = 'liu_scrypt';

function liu_hashPassword(liu_password) {
  const liu_salt = crypto.randomBytes(liu_SALT_BYTES);
  const liu_hash = crypto.scryptSync(String(liu_password), liu_salt, liu_KEY_LEN);
  return `${liu_PREFIX}$${liu_salt.toString('hex')}$${liu_hash.toString('hex')}`;
}

function liu_verifyPassword(liu_password, liu_stored) {
  if (!liu_stored || typeof liu_stored !== 'string') return false;
  const liu_parts = liu_stored.split('$');
  if (liu_parts.length !== 3 || liu_parts[0] !== liu_PREFIX) return false;

  const liu_salt = Buffer.from(liu_parts[1], 'hex');
  const liu_hash = Buffer.from(liu_parts[2], 'hex');
  if (!liu_salt.length || !liu_hash.length) return false;

  const liu_calc = crypto.scryptSync(String(liu_password), liu_salt, liu_hash.length);
  return liu_hash.length === liu_calc.length && crypto.timingSafeEqual(liu_hash, liu_calc);
}

module.exports = { liu_hashPassword, liu_verifyPassword };