/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：猜你喜欢接口控制器（可选 token，登录走 CF，游客走热销兜底）
 */
const liu_recommendService = require('../services/liutingxuan_recommend');
const { liu_verifyToken } = require('../utils/liutingxuan_token');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');

function liu_readToken(liu_req) {
  const liu_header = liu_req.headers.authorization || '';
  const liu_match = /^Bearer\s+(.+)$/i.exec(liu_header.trim());
  return liu_match ? liu_match[1] : '';
}

function liu_normalizeSize(liu_size) {
  const liu_n = parseInt(liu_size, 10);
  if (!Number.isFinite(liu_n) || liu_n <= 0) return 6;
  return Math.min(liu_n, 20);
}

// GET /api/liu_recommend?size=6
exports.liu_recommend = async (liu_req, liu_res) => {
  const liu_size = liu_normalizeSize(liu_req.query.size);

  try {
    // token 可选：无效或未登录按游客处理
    const liu_payload = liu_verifyToken(liu_readToken(liu_req));
    const liu_userId = liu_payload ? liu_payload.liu_user_id : null;
    const liu_data = await liu_recommendService.liu_getRecommendations(liu_userId, liu_size);
    return liu_ok(liu_res, liu_data);
  } catch (liu_err) {
    console.error('[liu_recommend] 查询失败：', liu_err);
    return liu_fail(liu_res, '推荐商品查询失败');
  }
};