/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连通性检查控制器
 */
const liu_pool = require('../config/liutingxuan_db');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');

// GET /api/liu_db/ping
exports.liu_ping = async (liu_req, liu_res) => {
  try {
    const [liu_rows] = await liu_pool.query('SELECT 1 AS liu_ok');
    const [liu_verRows] = await liu_pool.query('SELECT VERSION() AS liu_version');
    return liu_ok(
      liu_res,
      {
        liu_connected: Number(liu_rows[0].liu_ok) === 1,
        liu_database: process.env.DB_NAME || 'liu_fullstack',
        liu_version: liu_verRows[0].liu_version
      },
      '数据库连接正常'
    );
  } catch (liu_err) {
    console.error('[liu_db.ping] 数据库连接失败：', liu_err);
    return liu_fail(liu_res, '数据库连接失败');
  }
};