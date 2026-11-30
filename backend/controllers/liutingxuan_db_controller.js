/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试控制器
 */
const liu_dbModel = require('../models/liutingxuan_db_model');

exports.liu_connectDatabase = async (liu_req, liu_res) => {
  const liu_user = String(liu_req.body.liu_user || '').trim();
  const liu_password = String(liu_req.body.liu_password || '');

  if (!liu_user) {
    return liu_res.json({ code: 1, msg: '请输入用户名', data: null });
  }

  try {
    const liu_data = await liu_dbModel.liu_testConnection({ liu_user, liu_password });
    console.log('数据库连接成功：', liu_data);
    liu_res.json({ code: 0, msg: '数据库连接成功', data: liu_data });
  } catch (liu_err) {
    console.error('数据库连接失败：', liu_err.message);
    liu_res.json({ code: 1, msg: '数据库连接失败：' + liu_err.message, data: null });
  }
};