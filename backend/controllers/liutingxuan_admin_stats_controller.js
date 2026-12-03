/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台统计接口控制器
 */
const liu_statsModel = require('../models/liutingxuan_admin_stats_model');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');

// GET /api/liu_admin/stats
exports.liu_stats = async (liu_req, liu_res) => {
  try {
    const liu_categoryStats = await liu_statsModel.liu_categoryStats();
    const liu_userTrend = await liu_statsModel.liu_userTrend();
    return liu_ok(liu_res, {
      liu_category_stats: liu_categoryStats,
      liu_user_trend: liu_userTrend
    });
  } catch (liu_err) {
    console.error('[liu_admin.stats] 查询失败：', liu_err);
    return liu_fail(liu_res, '统计数据查询失败');
  }
};