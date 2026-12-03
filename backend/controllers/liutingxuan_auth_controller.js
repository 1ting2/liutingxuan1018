/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：认证接口控制器（注册、登录、获取当前用户）
 */
const liu_userModel = require('../models/liutingxuan_user_model');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');
const { liu_signToken } = require('../utils/liutingxuan_token');
const { liu_hashPassword, liu_verifyPassword } = require('../utils/liutingxuan_password');

const liu_PHONE_REG = /^1[3-9]\d{9}$/;

// POST /api/liu_auth/register
exports.liu_register = async (liu_req, liu_res) => {
  const liu_phone = String(liu_req.body.liu_phone || '').trim();
  const liu_password = String(liu_req.body.liu_password || '');
  const liu_nickname = String(liu_req.body.liu_nickname || '').trim();

  if (!liu_PHONE_REG.test(liu_phone)) return liu_fail(liu_res, '手机号格式不正确');
  if (liu_password.length < 6 || liu_password.length > 20) return liu_fail(liu_res, '密码长度需为 6-20 位');

  try {
    const liu_exist = await liu_userModel.liu_findByPhone(liu_phone);
    if (liu_exist) return liu_fail(liu_res, '该手机号已注册');

    const liu_newId = await liu_userModel.liu_createUser({
      liu_phone: liu_phone,
      liu_password_hash: liu_hashPassword(liu_password),
      liu_nickname: liu_nickname || '用户' + liu_phone.slice(-4)
    });

    const liu_user = await liu_userModel.liu_findById(liu_newId);
    return liu_ok(liu_res, {
      liu_user: liu_user,
      liu_token: liu_signToken(liu_newId)
    }, '注册成功');
  } catch (liu_err) {
    console.error('[liu_auth.register] 注册失败：', liu_err);
    return liu_fail(liu_res, '注册失败');
  }
};

// POST /api/liu_auth/login
exports.liu_login = async (liu_req, liu_res) => {
  const liu_phone = String(liu_req.body.liu_phone || '').trim();
  const liu_password = String(liu_req.body.liu_password || '');

  if (!liu_PHONE_REG.test(liu_phone)) return liu_fail(liu_res, '手机号或密码错误');
  if (!liu_password) return liu_fail(liu_res, '手机号或密码错误');

  try {
    const liu_row = await liu_userModel.liu_findByPhone(liu_phone);
    if (!liu_row || !liu_verifyPassword(liu_password, liu_row.liu_password_hash)) {
      return liu_fail(liu_res, '手机号或密码错误');
    }

    return liu_ok(liu_res, {
      liu_token: liu_signToken(liu_row.liu_id),
      liu_user: {
        liu_id: liu_row.liu_id,
        liu_phone: liu_row.liu_phone,
        liu_nickname: liu_row.liu_nickname,
        liu_avatar: liu_row.liu_avatar,
        liu_is_admin: liu_row.liu_is_admin
      }
    }, '登录成功');
  } catch (liu_err) {
    console.error('[liu_auth.login] 登录失败：', liu_err);
    return liu_fail(liu_res, '登录失败');
  }
};

// GET /api/liu_auth/me
exports.liu_me = async (liu_req, liu_res) => {
  try {
    const liu_user = await liu_userModel.liu_findById(liu_req.liu_user.liu_user_id);
    if (!liu_user) {
      return liu_res.status(401).json({ code: 401, msg: '用户不存在或已被删除', data: null });
    }
    return liu_ok(liu_res, liu_user);
  } catch (liu_err) {
    console.error('[liu_auth.me] 查询失败：', liu_err);
    return liu_fail(liu_res, '获取用户信息失败');
  }
};