/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台用户管理接口控制器
 */
const liu_userModel = require('../models/liutingxuan_admin_user_model');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');
const { liu_hashPassword } = require('../utils/liutingxuan_password');

const liu_PHONE_REG = /^1[3-9]\d{9}$/;

// POST /api/liu_admin/users（新增用户）
exports.liu_create = async (liu_req, liu_res) => {
  const liu_body = liu_req.body || {};
  const liu_phone = String(liu_body.liu_phone == null ? '' : liu_body.liu_phone).trim();
  const liu_nickname = String(liu_body.liu_nickname == null ? '' : liu_body.liu_nickname).trim();
  const liu_password = liu_body.liu_password == null || liu_body.liu_password === ''
    ? '123456'
    : String(liu_body.liu_password);

  if (!liu_PHONE_REG.test(liu_phone)) return liu_fail(liu_res, '手机号格式不正确');
  if (!liu_nickname) return liu_fail(liu_res, '昵称不能为空');
  if (liu_nickname.length > 50) return liu_fail(liu_res, '昵称长度不能超过 50 个字符');
  if (liu_password.length < 6 || liu_password.length > 20) return liu_fail(liu_res, '密码长度需为 6-20 位');

  let liu_isAdmin = 0;
  if (liu_body.liu_is_admin !== undefined && liu_body.liu_is_admin !== null && liu_body.liu_is_admin !== '') {
    liu_isAdmin = Number(liu_body.liu_is_admin);
    if (liu_isAdmin !== 0 && liu_isAdmin !== 1) return liu_fail(liu_res, '管理员标记仅允许 0 或 1');
  }

  try {
    const liu_exist = await liu_userModel.liu_findByPhone(liu_phone);
    if (liu_exist) return liu_fail(liu_res, '该手机号已存在');

    const liu_newId = await liu_userModel.liu_create({
      liu_phone: liu_phone,
      liu_nickname: liu_nickname,
      liu_password_hash: liu_hashPassword(liu_password),
      liu_is_admin: liu_isAdmin
    });

    const liu_user = await liu_userModel.liu_findById(liu_newId);
    return liu_ok(liu_res, liu_user, '用户新增成功');
  } catch (liu_err) {
    if (liu_err && liu_err.code === 'ER_DUP_ENTRY') {
      return liu_fail(liu_res, '该手机号已存在');
    }
    console.error('[liu_admin.users.create] 新增失败：', liu_err);
    return liu_fail(liu_res, '用户新增失败');
  }
};

// GET /api/liu_admin/users?kw=&page=&size=
exports.liu_list = async (liu_req, liu_res) => {
  try {
    const liu_data = await liu_userModel.liu_list({
      kw: liu_req.query.kw,
      page: liu_req.query.page,
      size: liu_req.query.size
    });
    return liu_ok(liu_res, liu_data);
  } catch (liu_err) {
    console.error('[liu_admin.users.list] 查询失败：', liu_err);
    return liu_fail(liu_res, '用户列表查询失败');
  }
};

// PUT /api/liu_admin/users/:id（仅允许修改昵称、是否管理员）
exports.liu_update = async (liu_req, liu_res) => {
  const liu_id = parseInt(liu_req.params.id, 10);
  if (!Number.isInteger(liu_id) || liu_id <= 0) return liu_fail(liu_res, '非法的用户 id');

  try {
    const liu_exist = await liu_userModel.liu_findById(liu_id);
    if (!liu_exist) return liu_fail(liu_res, '用户不存在');

    const liu_body = liu_req.body || {};
    const liu_data = {};

    if (liu_body.liu_nickname !== undefined) {
      const liu_nickname = String(liu_body.liu_nickname === null ? '' : liu_body.liu_nickname).trim();
      if (!liu_nickname) return liu_fail(liu_res, '昵称不能为空');
      liu_data.liu_nickname = liu_nickname;
    }
    if (liu_body.liu_is_admin !== undefined) {
      const liu_isAdmin = Number(liu_body.liu_is_admin);
      if (liu_isAdmin !== 0 && liu_isAdmin !== 1) return liu_fail(liu_res, '管理员标记仅允许 0 或 1');
      liu_data.liu_is_admin = liu_isAdmin;
    }

    if (!Object.keys(liu_data).length) return liu_fail(liu_res, '仅允许修改昵称与是否管理员');

    await liu_userModel.liu_update(liu_id, liu_data);
    const liu_user = await liu_userModel.liu_findById(liu_id);
    return liu_ok(liu_res, liu_user, '用户更新成功');
  } catch (liu_err) {
    console.error('[liu_admin.users.update] 更新失败：', liu_err);
    return liu_fail(liu_res, '用户更新失败');
  }
};

// DELETE /api/liu_admin/users/:id（禁止删除自己与最后一个管理员）
exports.liu_remove = async (liu_req, liu_res) => {
  const liu_id = parseInt(liu_req.params.id, 10);
  if (!Number.isInteger(liu_id) || liu_id <= 0) return liu_fail(liu_res, '非法的用户 id');

  try {
    const liu_exist = await liu_userModel.liu_findById(liu_id);
    if (!liu_exist) return liu_fail(liu_res, '用户不存在');

    if (liu_id === Number(liu_req.liu_user.liu_user_id)) {
      return liu_fail(liu_res, '不能删除当前登录用户');
    }
    if (Number(liu_exist.liu_is_admin) === 1) {
      const liu_adminCount = await liu_userModel.liu_countAdmins();
      if (liu_adminCount <= 1) return liu_fail(liu_res, '不能删除最后一个管理员');
    }

    await liu_userModel.liu_remove(liu_id);
    return liu_ok(liu_res, { liu_id: liu_id }, '用户删除成功');
  } catch (liu_err) {
    console.error('[liu_admin.users.remove] 删除失败：', liu_err);
    return liu_fail(liu_res, '用户删除失败');
  }
};