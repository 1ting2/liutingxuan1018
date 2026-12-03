/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 导购页交互（粒子背景、快捷问题、聊天发送、推荐卡片、顶部错误提示）
 * 约束：复用 liutingxuan_common.js 的 liu_api / liu_initCanvas / liu_escape / liu_money / liu_toast
 */
(function (liu_window, liu_document) {
  'use strict';

  const LIU_QUICK_QUESTIONS = [
    '200元以内静音无线鼠标',
    '送女朋友的百元礼物',
    '宿舍用小台灯'
  ];
  const LIU_HISTORY_LIMIT = 6;

  const liu_state = {
    liu_sending: false,
    liu_history: []
  };

  const liu_els = {
    canvas: null,
    chat: null,
    input: null,
    send: null,
    form: null,
    clear: null,
    notice: null,
    noticeText: null,
    noticeClose: null
  };

  function liu_cache_elements() {
    liu_els.canvas = liu_document.getElementById('liu_ai_canvas');
    liu_els.chat = liu_document.getElementById('liu_ai_chat');
    liu_els.input = liu_document.getElementById('liu_ai_input');
    liu_els.send = liu_document.getElementById('liu_ai_send');
    liu_els.form = liu_document.getElementById('liu_ai_form');
    liu_els.clear = liu_document.getElementById('liu_ai_clear');
    liu_els.notice = liu_document.getElementById('liu_ai_notice');
    liu_els.noticeText = liu_document.getElementById('liu_ai_notice_text');
    liu_els.noticeClose = liu_document.getElementById('liu_ai_notice_close');
  }

  function liu_scroll_bottom() {
    if (!liu_els.chat) return;
    liu_els.chat.scrollTop = liu_els.chat.scrollHeight;
  }

  function liu_render_welcome() {
    if (!liu_els.chat) return;

    const liu_quick_html = LIU_QUICK_QUESTIONS.map(function (liu_question) {
      return '<button class="liu_ai_quick_item" type="button">' + liu_escape(liu_question) + '</button>';
    }).join('');

    liu_els.chat.innerHTML =
      '<div class="liu_ai_welcome">' +
        '<div class="liu_chat_row">' +
          '<span class="liu_chat_avatar"><i class="ri-robot-2-line"></i></span>' +
          '<div class="liu_bubble">你好，我是淘宝 AI 导购。告诉我你的预算和需求，我会从在售商品里挑 3 件最合适的。<br>也可以点击下面的问题快速体验。</div>' +
        '</div>' +
        '<div class="liu_ai_quick">' + liu_quick_html + '</div>' +
      '</div>';

    liu_scroll_bottom();
  }

  function liu_append_user(liu_text) {
    const liu_row = liu_document.createElement('div');
    liu_row.className = 'liu_chat_row liu_chat_row--me';

    const liu_avatar = liu_document.createElement('span');
    liu_avatar.className = 'liu_chat_avatar';
    liu_avatar.innerHTML = '<i class="ri-user-smile-line"></i>';

    const liu_bubble = liu_document.createElement('div');
    liu_bubble.className = 'liu_bubble';
    liu_bubble.textContent = liu_text;

    liu_row.appendChild(liu_avatar);
    liu_row.appendChild(liu_bubble);
    liu_els.chat.appendChild(liu_row);
    liu_scroll_bottom();
  }

  function liu_cards_html(liu_items) {
    const liu_list = Array.isArray(liu_items) ? liu_items : [];

    return liu_list.map(function (liu_item) {
      const liu_id = parseInt(liu_item.liu_id, 10);
      if (!Number.isFinite(liu_id) || liu_id <= 0) return '';

      const liu_title = liu_item.liu_title || '商品';
      const liu_cover = liu_item.liu_cover
        ? '<img src="' + liu_escape(liu_item.liu_cover) + '" alt="' + liu_escape(liu_title) + '" loading="lazy">'
        : '<i class="ri-image-line"></i>';
      const liu_reason = liu_item.liu_reason
        ? '<p class="liu_ai_card_reason"><i class="ri-lightbulb-flash-line"></i><span>' +
            liu_escape(liu_item.liu_reason) + '</span></p>'
        : '';

      return '<a class="liu_ai_card" href="detail.html?id=' + liu_id + '">' +
        '<div class="liu_ai_card_cover">' + liu_cover + '</div>' +
        '<div class="liu_ai_card_info">' +
          '<p class="liu_ai_card_title">' + liu_escape(liu_title) + '</p>' +
          '<p class="liu_ai_card_price liu_price">' + liu_money(liu_item.liu_price) + '</p>' +
          liu_reason +
        '</div>' +
        '<i class="ri-arrow-right-s-line liu_ai_card_arrow"></i>' +
      '</a>';
    }).join('');
  }

  function liu_append_ai(liu_text, liu_items) {
    const liu_row = liu_document.createElement('div');
    liu_row.className = 'liu_chat_row';

    const liu_avatar = liu_document.createElement('span');
    liu_avatar.className = 'liu_chat_avatar';
    liu_avatar.innerHTML = '<i class="ri-robot-2-line"></i>';

    const liu_answer = liu_document.createElement('div');
    liu_answer.className = 'liu_ai_answer';

    const liu_bubble = liu_document.createElement('div');
    liu_bubble.className = 'liu_bubble';
    liu_bubble.textContent = String(liu_text || '');
    liu_answer.appendChild(liu_bubble);

    const liu_cards = liu_cards_html(liu_items);
    if (liu_cards) {
      const liu_cards_box = liu_document.createElement('div');
      liu_cards_box.className = 'liu_ai_cards';
      liu_cards_box.innerHTML = liu_cards;
      liu_answer.appendChild(liu_cards_box);
    }

    liu_row.appendChild(liu_avatar);
    liu_row.appendChild(liu_answer);
    liu_els.chat.appendChild(liu_row);
    liu_scroll_bottom();
  }

  function liu_show_typing() {
    liu_remove_typing();

    const liu_row = liu_document.createElement('div');
    liu_row.className = 'liu_chat_row';
    liu_row.id = 'liu_ai_typing';
    liu_row.innerHTML =
      '<span class="liu_chat_avatar"><i class="ri-robot-2-line"></i></span>' +
      '<div class="liu_bubble">' +
        '<span class="liu_ai_typing">' +
          '<span class="liu_ai_typing_dot"></span>' +
          '<span class="liu_ai_typing_dot"></span>' +
          '<span class="liu_ai_typing_dot"></span>' +
          '<span class="liu_ai_typing_text">AI 思考中…</span>' +
        '</span>' +
      '</div>';

    liu_els.chat.appendChild(liu_row);
    liu_scroll_bottom();
  }

  function liu_remove_typing() {
    const liu_typing = liu_document.getElementById('liu_ai_typing');
    if (liu_typing) liu_typing.remove();
  }

  function liu_set_sending(liu_sending) {
    liu_state.liu_sending = liu_sending;
    if (liu_els.send) liu_els.send.disabled = liu_sending;
  }

  function liu_show_notice(liu_message) {
    if (!liu_els.notice || !liu_els.noticeText) return;
    liu_els.noticeText.textContent = liu_message;
    liu_els.notice.hidden = false;
  }

  function liu_hide_notice() {
    if (!liu_els.notice || !liu_els.noticeText) return;
    liu_els.notice.hidden = true;
    liu_els.noticeText.textContent = '';
  }

  function liu_friendly_error(liu_error) {
    const liu_message = String(liu_error && liu_error.message ? liu_error.message : '') || '未知错误';

    if (liu_message.indexOf('未配置 AI 服务密钥') >= 0) {
      return 'AI 导购暂未开启：' + liu_message + '。配置后重启后端即可使用。';
    }
    if (liu_message.indexOf('接口不存在') >= 0) {
      return 'AI 推荐接口暂不可用（' + liu_message + '），请确认后端已挂载 /api/liu_ai/recommend。';
    }
    if (liu_message.indexOf('Failed to fetch') >= 0 || liu_message.indexOf('NetworkError') >= 0) {
      return '网络异常，请确认后端服务已在 9325 端口启动后重试。';
    }
    return 'AI 导购请求失败：' + liu_message;
  }

  async function liu_send(liu_text) {
    const liu_query = String(liu_text || '').trim();

    if (!liu_query) {
      liu_toast('请输入你想买的商品', 'warning');
      return;
    }
    if (liu_state.liu_sending) return;

    const liu_history = liu_state.liu_history.slice(-LIU_HISTORY_LIMIT);

    liu_hide_notice();
    liu_append_user(liu_query);
    liu_state.liu_history.push({ role: 'user', content: liu_query });
    if (liu_els.input) liu_els.input.value = '';

    liu_set_sending(true);
    liu_show_typing();

    try {
      const liu_data = await liu_api('/api/liu_ai/recommend', {
        method: 'POST',
        body: {
          liu_query: liu_query,
          liu_history: liu_history
        }
      });

      console.log('[liu_ai] 推荐响应：', liu_data);
      liu_remove_typing();

      const liu_reply = liu_data && liu_data.liu_reply
        ? String(liu_data.liu_reply)
        : '根据你的需求，为你推荐以下商品';
      const liu_items = liu_data && Array.isArray(liu_data.liu_items) ? liu_data.liu_items : [];

      liu_append_ai(liu_reply, liu_items);

      liu_state.liu_history.push({ role: 'assistant', content: liu_reply });
      liu_state.liu_history = liu_state.liu_history.slice(-12);
    } catch (liu_error) {
      console.error('[liu_ai] 推荐失败：', liu_error);
      liu_remove_typing();
      liu_show_notice(liu_friendly_error(liu_error));
    } finally {
      liu_set_sending(false);
      if (liu_els.input) liu_els.input.focus();
    }
  }

  function liu_clear_chat() {
    if (liu_state.liu_sending) {
      liu_toast('AI 正在思考，请稍候', 'warning');
      return;
    }

    liu_state.liu_history = [];
    liu_hide_notice();
    liu_render_welcome();
    liu_toast('对话已清空', 'success');
  }

  function liu_init_events() {
    if (liu_els.form) {
      liu_els.form.addEventListener('submit', function (liu_event) {
        liu_event.preventDefault();
        if (!liu_els.input) return;
        liu_send(liu_els.input.value);
      });
    }

    if (liu_els.chat) {
      liu_els.chat.addEventListener('click', function (liu_event) {
        const liu_chip = liu_event.target.closest('.liu_ai_quick_item');
        if (!liu_chip) return;
        liu_send(liu_chip.textContent);
      });
    }

    if (liu_els.clear) {
      liu_els.clear.addEventListener('click', liu_clear_chat);
    }

    if (liu_els.noticeClose) {
      liu_els.noticeClose.addEventListener('click', liu_hide_notice);
    }
  }

  liu_cache_elements();
  liu_initCanvas('liu_ai_canvas');
  liu_render_welcome();
  liu_init_events();
})(window, document);