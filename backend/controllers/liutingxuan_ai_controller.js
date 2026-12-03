/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 购物助手接口控制器（参数校验、模型调用、结果校验与降级）
 */
const liu_aiService = require('../services/liutingxuan_ai_service');
const { liu_ok, liu_fail } = require('../utils/liutingxuan_response');

const liu_FALLBACK_REASON = '综合销量与匹配度推荐';

function liu_pickItem(liu_product, liu_reason) {
  return {
    liu_id: Number(liu_product.liu_id),
    liu_title: liu_product.liu_title,
    liu_price: liu_product.liu_price,
    liu_cover: liu_product.liu_cover,
    liu_sales: Number(liu_product.liu_sales),
    liu_reason: liu_reason
  };
}

// POST /api/liu_ai/recommend
exports.liu_recommend = async (liu_req, liu_res) => {
  const liu_query = String(liu_req.body && liu_req.body.liu_query ? liu_req.body.liu_query : '').trim();
  if (!liu_query) return liu_fail(liu_res, '请输入购物需求');

  const liu_history = Array.isArray(liu_req.body.liu_history) ? liu_req.body.liu_history : [];

  try {
    const liu_candidates = await liu_aiService.liu_findCandidates(liu_query);
    if (!liu_candidates.length) return liu_fail(liu_res, '暂无可用商品');

    const liu_messages = liu_aiService.liu_buildMessages(liu_query, liu_history, liu_candidates);
    const liu_content = await liu_aiService.liu_requestAI(liu_messages);
    const liu_parsed = liu_aiService.liu_parseAIResponse(liu_content);
    if (!liu_parsed || typeof liu_parsed !== 'object') {
      return liu_fail(liu_res, 'AI 返回内容解析失败，请稍后重试');
    }

    const liu_map = new Map();
    liu_candidates.forEach((liu_item) => liu_map.set(Number(liu_item.liu_id), liu_item));

    const liu_items = [];
    if (liu_parsed && Array.isArray(liu_parsed.liu_recommendations)) {
      liu_parsed.liu_recommendations.forEach((liu_rec) => {
        if (liu_items.length >= 3 || !liu_rec) return;
        const liu_id = Number(liu_rec.liu_product_id);
        if (!Number.isFinite(liu_id) || !liu_map.has(liu_id)) return;
        if (liu_items.some((liu_item) => liu_item.liu_id === liu_id)) return;

        const liu_reason = String(liu_rec.liu_reason || '').trim().slice(0, 30) || liu_FALLBACK_REASON;
        liu_items.push(liu_pickItem(liu_map.get(liu_id), liu_reason));
      });
    }

    let liu_reply = liu_parsed && typeof liu_parsed.liu_reply === 'string'
      ? liu_parsed.liu_reply
      : String(liu_content || '');

    if (!liu_items.length) {
      liu_candidates.slice(0, 3).forEach((liu_product) => {
        liu_items.push(liu_pickItem(liu_product, liu_FALLBACK_REASON));
      });
      liu_reply = String(liu_content || '').trim() || '暂时无法生成建议，为你推荐以下热销商品';
    }

    return liu_ok(liu_res, {
      liu_reply: liu_reply,
      liu_items: liu_items
    }, '推荐成功');
  } catch (liu_err) {
    if (liu_err && liu_err.liu_type === 'NO_KEY') {
      return liu_fail(liu_res, '未配置 AI 服务密钥，请在 backend/.env 中填写 SILICONFLOW_API_KEY');
    }
    if (liu_err && liu_err.liu_type === 'HTTP') {
      return liu_fail(liu_res, 'AI 服务暂时不可用（状态码 ' + liu_err.liu_status + '）');
    }
    if (liu_err && liu_err.liu_type === 'TIMEOUT') {
      return liu_fail(liu_res, 'AI 服务响应超时，请稍后重试');
    }
    console.error('[liu_ai.recommend] 调用失败：', liu_err);
    return liu_fail(liu_res, 'AI 服务暂时不可用，请稍后重试');
  }
};