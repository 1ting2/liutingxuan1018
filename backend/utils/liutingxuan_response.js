/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：统一响应格式 { code:0, msg, data }
 */
exports.liu_ok = (liu_res, liu_data = null, liu_msg = '操作成功') => {
  return liu_res.json({ code: 0, msg: liu_msg, data: liu_data });
};

exports.liu_fail = (liu_res, liu_msg = '操作失败', liu_code = 1) => {
  return liu_res.json({ code: liu_code, msg: liu_msg, data: null });
};