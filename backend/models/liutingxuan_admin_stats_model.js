/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台统计查询（分类商品数、最近 7 天新增用户趋势）
 */
const liu_pool = require('../config/liutingxuan_db');

/**
 * 各分类商品数量（LEFT JOIN 保证无商品分类也返回 0）
 */
async function liu_categoryStats() {
  const [liu_rows] = await liu_pool.query(
    'SELECT c.liu_name AS liu_name, COUNT(p.liu_id) AS liu_count' +
      ' FROM liu_category c LEFT JOIN liu_product p ON p.liu_category_id = c.liu_id' +
      ' GROUP BY c.liu_id, c.liu_name, c.liu_sort' +
      ' ORDER BY c.liu_sort ASC, c.liu_id ASC'
  );
  return liu_rows.map((liu_row) => ({
    liu_name: liu_row.liu_name,
    liu_count: Number(liu_row.liu_count) || 0
  }));
}

function liu_fmtDate(liu_date) {
  const liu_y = liu_date.getFullYear();
  const liu_m = String(liu_date.getMonth() + 1).padStart(2, '0');
  const liu_d = String(liu_date.getDate()).padStart(2, '0');
  return `${liu_y}-${liu_m}-${liu_d}`;
}

/**
 * 最近 7 天每日新增用户数（含今天，无数据补 0）
 */
async function liu_userTrend() {
  const liu_days = 7;
  const liu_today = new Date();
  liu_today.setHours(0, 0, 0, 0);

  const liu_dateList = [];
  for (let liu_i = liu_days - 1; liu_i >= 0; liu_i -= 1) {
    const liu_day = new Date(liu_today.getTime() - liu_i * 24 * 60 * 60 * 1000);
    liu_dateList.push(liu_fmtDate(liu_day));
  }

  const [liu_rows] = await liu_pool.query(
    "SELECT DATE_FORMAT(liu_created_at, '%Y-%m-%d') AS liu_date, COUNT(*) AS liu_count" +
      ' FROM liu_user WHERE liu_created_at >= ?' +
      " GROUP BY DATE_FORMAT(liu_created_at, '%Y-%m-%d')",
    [liu_dateList[0] + ' 00:00:00']
  );

  const liu_countMap = {};
  for (const liu_row of liu_rows) {
    liu_countMap[liu_row.liu_date] = Number(liu_row.liu_count) || 0;
  }

  return liu_dateList.map((liu_date) => ({
    liu_date: liu_date,
    liu_count: liu_countMap[liu_date] || 0
  }));
}

module.exports = {
  liu_categoryStats,
  liu_userTrend
};