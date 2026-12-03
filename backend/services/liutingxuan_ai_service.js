/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 购物助手服务（候选商品检索 + SiliconFlow Chat Completions 调用与解析）
 */
const liu_pool = require('../config/liutingxuan_db');

const liu_CANDIDATE_FIELDS = [
  'p.liu_id',
  'p.liu_title',
  'p.liu_price',
  'p.liu_cover',
  'p.liu_sales',
  'p.liu_tags'
].join(', ');

const liu_MAX_CANDIDATES = 10;

/**
 * 按空格与中英文标点切分查询关键词，去重并过滤空串，仅保留长度 ≥2 的词
 * @param {string} liu_query
 */
function liu_splitQuery(liu_query) {
  const liu_parts = String(liu_query || '').split(/[\s,，。、;；:：!！?？()（）[\]【】{}<>《》"'“”‘’|/\\+\-—_=~`@#$%^&*]+/);
  const liu_seen = new Set();
  const liu_tokens = [];
  liu_parts.forEach((liu_item) => {
    const liu_token = String(liu_item || '').trim();
    if (liu_token.length < 2 || liu_seen.has(liu_token)) return;
    liu_seen.add(liu_token);
    liu_tokens.push(liu_token);
  });
  return liu_tokens;
}

/**
 * 从查询中解析价格上限，支持“200元以内 / 200元以下 / 200以内”
 * @param {string} liu_query
 * @returns {number|null}
 */
function liu_parseMaxPrice(liu_query) {
  const liu_match = /(\d+(?:\.\d+)?)\s*(?:元|块)?\s*(?:以内|以下)/.exec(String(liu_query || ''));
  if (!liu_match) return null;
  const liu_price = Number(liu_match[1]);
  return Number.isFinite(liu_price) && liu_price > 0 ? liu_price : null;
}

/**
 * 检索候选商品：关键词 LIKE 命中（可叠加价格上限），无命中取热销 10 条
 * @param {string} liu_query
 */
async function liu_findCandidates(liu_query) {
  const liu_tokens = liu_splitQuery(liu_query);
  const liu_maxPrice = liu_parseMaxPrice(liu_query);

  if (liu_tokens.length) {
    const liu_where = ['p.liu_status = 1'];
    const liu_values = [];
    const liu_likeWhere = [];
    liu_tokens.forEach((liu_token) => {
      const liu_like = '%' + liu_token + '%';
      liu_likeWhere.push('(p.liu_title LIKE ? OR p.liu_subtitle LIKE ? OR p.liu_tags LIKE ?)');
      liu_values.push(liu_like, liu_like, liu_like);
    });
    liu_where.push('(' + liu_likeWhere.join(' OR ') + ')');
    if (liu_maxPrice !== null) {
      liu_where.push('p.liu_price <= ?');
      liu_values.push(liu_maxPrice);
    }

    const [liu_rows] = await liu_pool.query(
      'SELECT ' + liu_CANDIDATE_FIELDS +
        ' FROM liu_product p WHERE ' + liu_where.join(' AND ') +
        ' ORDER BY p.liu_sales DESC, p.liu_id DESC LIMIT ?',
      [...liu_values, liu_MAX_CANDIDATES]
    );
    if (liu_rows.length) return liu_rows;
  }

  // 无关键词命中时取热销 10 条兜底
  const [liu_hotRows] = await liu_pool.query(
    'SELECT ' + liu_CANDIDATE_FIELDS +
      ' FROM liu_product p WHERE p.liu_status = 1' +
      ' ORDER BY p.liu_sales DESC, p.liu_id DESC LIMIT ?',
    [liu_MAX_CANDIDATES]
  );
  return liu_hotRows;
}

/**
 * 构造发送给大模型的 messages
 * @param {string} liu_query 当前用户消息
 * @param {Array} liu_history 历史对话
 * @param {Array} liu_candidates 候选商品
 */
function liu_buildMessages(liu_query, liu_history, liu_candidates) {
  const liu_candidateJson = JSON.stringify(liu_candidates.map((liu_item) => ({
    id: Number(liu_item.liu_id),
    title: liu_item.liu_title,
    price: Number(liu_item.liu_price),
    tags: liu_item.liu_tags,
    sales: Number(liu_item.liu_sales)
  })));

  const liu_system = [
    '你是淘宝导购助手，只能从候选商品中挑选，输出严格 JSON，不要 Markdown。',
    '候选商品：' + liu_candidateJson,
    '请根据用户的购物需求，从候选商品中挑选 3 件最合适的商品，不得编造候选商品以外的商品。',
    '只输出一个 JSON 对象，格式为：',
    '{"liu_reply":"一句总建议","liu_recommendations":[{"liu_product_id":数字,"liu_reason":"30字内理由"}]}',
    'liu_product_id 必须来自候选商品的 id；liu_reason 不超过 30 字；不要输出 JSON 以外的任何文字。'
  ].join('\n');

  const liu_messages = [{ role: 'system', content: liu_system }];

  const liu_recent = Array.isArray(liu_history) ? liu_history.slice(-6) : [];
  liu_recent.forEach((liu_msg) => {
    if (!liu_msg || typeof liu_msg !== 'object') return;
    const liu_role = String(liu_msg.role || '');
    const liu_content = String(liu_msg.content || '').trim();
    if ((liu_role === 'user' || liu_role === 'assistant') && liu_content) {
      liu_messages.push({ role: liu_role, content: liu_content });
    }
  });

  liu_messages.push({ role: 'user', content: String(liu_query) });
  return liu_messages;
}

/**
 * 调用 SiliconFlow Chat Completions
 * @param {Array} liu_messages
 * @returns {Promise<string>} 模型原始文本
 */
async function liu_requestAI(liu_messages) {
  const liu_key = String(process.env.SILICONFLOW_API_KEY || '').trim();
  if (!liu_key) {
    const liu_err = new Error('未配置 AI 服务密钥');
    liu_err.liu_type = 'NO_KEY';
    throw liu_err;
  }

  const liu_base = String(process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
  const liu_model = String(process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash');

  const liu_controller = new AbortController();
  const liu_timer = setTimeout(() => liu_controller.abort(), 20000);

  try {
    const liu_response = await fetch(liu_base + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + liu_key
      },
      body: JSON.stringify({
        model: liu_model,
        messages: liu_messages,
        temperature: 0.4,
        max_tokens: 800
      }),
      signal: liu_controller.signal
    });

    const liu_text = await liu_response.text();
    console.log('[liu_ai] 原始响应：', liu_text);

    if (!liu_response.ok) {
      const liu_err = new Error('AI 服务返回非 2xx');
      liu_err.liu_type = 'HTTP';
      liu_err.liu_status = liu_response.status;
      throw liu_err;
    }

    const liu_json = JSON.parse(liu_text);
    const liu_content = liu_json && liu_json.choices && liu_json.choices[0] &&
      liu_json.choices[0].message && liu_json.choices[0].message.content;
    return String(liu_content || '');
  } catch (liu_err) {
    if (liu_err && liu_err.liu_type) throw liu_err;
    if (liu_err && liu_err.name === 'AbortError') {
      const liu_timeoutErr = new Error('AI 服务响应超时');
      liu_timeoutErr.liu_type = 'TIMEOUT';
      throw liu_timeoutErr;
    }
    const liu_requestErr = new Error('AI 服务请求失败');
    liu_requestErr.liu_type = 'REQUEST';
    throw liu_requestErr;
  } finally {
    clearTimeout(liu_timer);
  }
}

/**
 * 解析模型输出：剥离 ```json 代码块后 JSON.parse，失败时尝试截取首尾花括号
 * @param {string} liu_content
 */
function liu_parseAIResponse(liu_content) {
  let liu_text = String(liu_content || '').trim();
  liu_text = liu_text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();

  try {
    return JSON.parse(liu_text);
  } catch (liu_err) {
    const liu_start = liu_text.indexOf('{');
    const liu_end = liu_text.lastIndexOf('}');
    if (liu_start >= 0 && liu_end > liu_start) {
      try {
        return JSON.parse(liu_text.slice(liu_start, liu_end + 1));
      } catch (liu_innerErr) {
        return null;
      }
    }
    return null;
  }
}

module.exports = {
  liu_splitQuery,
  liu_findCandidates,
  liu_buildMessages,
  liu_requestAI,
  liu_parseAIResponse
};