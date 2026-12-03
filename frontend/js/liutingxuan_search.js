/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：淘宝移动端模仿 - 搜索页逻辑（回车/按钮搜索、搜索历史 localStorage、结果分页、空状态、URL kw 自动搜索）
 */
(function () {
  'use strict';

  const LIU_CART_KEY = 'liu_cart';
  const LIU_HISTORY_KEY = 'liu_search_history';
  const LIU_HISTORY_MAX = 8;
  const LIU_PAGE_SIZE = 10;

  const liu_search_input = document.getElementById('liu_search_input');
  const liu_search_btn = document.getElementById('liu_search_btn');
  const liu_history_box = document.getElementById('liu_search_history_box');
  const liu_history_tags = document.getElementById('liu_search_history');
  const liu_clear_btn = document.getElementById('liu_search_clear');
  const liu_search_hint = document.getElementById('liu_search_hint');
  const liu_search_summary = document.getElementById('liu_search_summary');
  const liu_search_grid = document.getElementById('liu_search_grid');
  const liu_search_pager = document.getElementById('liu_search_pager');

  const liu_state = {
    kw: liu_qs('kw').trim(),
    page: parseInt(liu_qs('page'), 10) || 1,
    size: LIU_PAGE_SIZE,
    total: 0,
    seq: 0
  };

  /* ---------- 通用小工具 ---------- */
  function liu_empty_html(liu_text, liu_icon) {
    return '<div class="liu_empty"><i class="' + (liu_icon || 'ri-inbox-2-line') + '"></i><p>' +
      liu_escape(liu_text) + '</p></div>';
  }

  function liu_cover_url(liu_item) {
    return liu_item && liu_item.liu_cover ? String(liu_item.liu_cover) : 'images/product-01.jpg';
  }

  function liu_sales_text(liu_number) {
    const liu_n = Number(liu_number) || 0;
    if (liu_n >= 10000) {
      return (liu_n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    }
    return String(liu_n);
  }

  function liu_card_html(liu_item) {
    const liu_title = liu_escape(liu_item.liu_title);
    const liu_cover = liu_escape(liu_cover_url(liu_item));
    const liu_price = Number(liu_item.liu_price) || 0;
    const liu_origin = Number(liu_item.liu_original_price) || 0;
    const liu_tags = String(liu_item.liu_tags || '').split(',').filter(function (liu_tag) {
      return liu_tag.trim() !== '';
    }).slice(0, 2);
    const liu_origin_html = liu_origin > liu_price
      ? '<span class="liu_price--origin">' + liu_money(liu_origin) + '</span>'
      : '';
    const liu_tag_html = liu_tags.map(function (liu_tag) {
      return '<span class="liu_goods_tag">' + liu_escape(liu_tag.trim()) + '</span>';
    }).join('');

    return '<a class="liu_goods_card" href="detail.html?id=' + encodeURIComponent(liu_item.liu_id) + '">' +
      '<div class="liu_goods_cover">' +
        '<img class="liu_goods_img" src="' + liu_cover + '" alt="' + liu_title + '" loading="lazy" ' +
          'onerror="this.onerror=null;this.src=\'images/product-01.jpg\'">' +
      '</div>' +
      '<div class="liu_goods_info">' +
        '<h3 class="liu_goods_title">' + liu_title + '</h3>' +
        (liu_item.liu_subtitle ? '<p class="liu_goods_desc">' + liu_escape(liu_item.liu_subtitle) + '</p>' : '') +
        '<div class="liu_goods_meta">' +
          '<span class="liu_price">' + liu_money(liu_price) + '</span>' +
          liu_origin_html +
          '<span class="liu_goods_sales">已售 ' + liu_sales_text(liu_item.liu_sales) + '</span>' +
        '</div>' +
        (liu_tag_html ? '<div class="liu_goods_tags">' + liu_tag_html + '</div>' : '') +
      '</div>' +
    '</a>';
  }

  function liu_read_cart() {
    try {
      const liu_raw = window.localStorage.getItem(LIU_CART_KEY);
      const liu_list = JSON.parse(liu_raw || '[]');
      return Array.isArray(liu_list) ? liu_list : [];
    } catch (liu_error) {
      console.warn('[liu_search] 读取购物车失败：', liu_error);
      return [];
    }
  }

  function liu_update_cart_badge() {
    const liu_total = liu_read_cart().reduce(function (liu_sum, liu_item) {
      return liu_sum + (parseInt(liu_item.liu_quantity, 10) || 0);
    }, 0);
    const liu_cart_item = document.querySelectorAll('.liu_tabbar_item')[2];
    if (!liu_cart_item) return;

    let liu_badge = liu_cart_item.querySelector('.liu_badge');
    if (liu_total <= 0) {
      if (liu_badge) liu_badge.remove();
      return;
    }
    if (!liu_badge) {
      liu_badge = document.createElement('span');
      liu_badge.className = 'liu_badge';
      liu_cart_item.appendChild(liu_badge);
    }
    liu_badge.textContent = liu_total > 99 ? '99+' : String(liu_total);
  }

  /* ---------- 搜索历史 ---------- */
  function liu_read_history() {
    try {
      const liu_raw = window.localStorage.getItem(LIU_HISTORY_KEY);
      const liu_list = JSON.parse(liu_raw || '[]');
      if (!Array.isArray(liu_list)) return [];
      return liu_list.filter(function (liu_item) {
        return typeof liu_item === 'string' && liu_item.trim() !== '';
      }).slice(0, LIU_HISTORY_MAX);
    } catch (liu_error) {
      console.warn('[liu_search] 读取搜索历史失败：', liu_error);
      return [];
    }
  }

  function liu_save_history(liu_kw) {
    try {
      const liu_list = liu_read_history().filter(function (liu_item) {
        return liu_item !== liu_kw;
      });
      liu_list.unshift(liu_kw);
      window.localStorage.setItem(LIU_HISTORY_KEY, JSON.stringify(liu_list.slice(0, LIU_HISTORY_MAX)));
    } catch (liu_error) {
      console.warn('[liu_search] 保存搜索历史失败：', liu_error);
    }
  }

  function liu_render_history() {
    if (!liu_history_box || !liu_history_tags) return;

    const liu_list = liu_read_history();
    if (!liu_list.length) {
      liu_history_box.hidden = true;
      liu_history_tags.innerHTML = '';
      return;
    }

    liu_history_box.hidden = false;
    liu_history_tags.innerHTML = liu_list.map(function (liu_kw) {
      return '<button class="liu_search_tag" type="button" data-kw="' + liu_escape(liu_kw) + '">' +
        '<i class="ri-time-line"></i> ' + liu_escape(liu_kw) + '</button>';
    }).join('');
  }

  liu_history_tags.addEventListener('click', function (liu_event) {
    const liu_btn = liu_event.target.closest('.liu_search_tag');
    if (!liu_btn) return;

    const liu_kw = liu_btn.dataset.kw || '';
    if (!liu_kw) return;
    liu_search_input.value = liu_kw;
    liu_do_search(liu_kw, 1, true);
  });

  if (liu_clear_btn) {
    liu_clear_btn.addEventListener('click', function () {
      try {
        window.localStorage.removeItem(LIU_HISTORY_KEY);
      } catch (liu_error) {
        console.warn('[liu_search] 清空搜索历史失败：', liu_error);
      }
      liu_render_history();
      liu_toast('已清空搜索历史', 'success');
    });
  }

  /* ---------- 地址栏 ---------- */
  function liu_update_url() {
    const liu_params = new URLSearchParams();
    if (liu_state.kw) liu_params.set('kw', liu_state.kw);
    if (liu_state.page > 1) liu_params.set('page', String(liu_state.page));

    const liu_query = liu_params.toString();
    try {
      window.history.replaceState(null, '', 'search.html' + (liu_query ? '?' + liu_query : ''));
    } catch (liu_error) {
      console.warn('[liu_search] 更新地址栏失败：', liu_error);
    }
  }

  /* ---------- 分页 ---------- */
  function liu_render_pager() {
    if (!liu_search_pager) return;

    const liu_pages = Math.max(1, Math.ceil(liu_state.total / liu_state.size));
    if (liu_state.total <= 0) {
      liu_search_pager.innerHTML = '';
      return;
    }

    let liu_start = Math.max(1, liu_state.page - 2);
    let liu_end = Math.min(liu_pages, liu_start + 4);
    liu_start = Math.max(1, liu_end - 4);

    let liu_html = '<button class="liu_pager_item" type="button" data-page="' +
      (liu_state.page - 1) + '"' + (liu_state.page <= 1 ? ' disabled' : '') + '>上一页</button>';

    for (let liu_page = liu_start; liu_page <= liu_end; liu_page++) {
      liu_html += '<button class="liu_pager_item' +
        (liu_page === liu_state.page ? ' liu_pager_item--active' : '') +
        '" type="button" data-page="' + liu_page + '">' + liu_page + '</button>';
    }

    liu_html += '<button class="liu_pager_item" type="button" data-page="' +
      (liu_state.page + 1) + '"' + (liu_state.page >= liu_pages ? ' disabled' : '') + '>下一页</button>';

    liu_search_pager.innerHTML = liu_html;
  }

  liu_search_pager.addEventListener('click', function (liu_event) {
    const liu_btn = liu_event.target.closest('.liu_pager_item');
    if (!liu_btn || liu_btn.disabled) return;

    const liu_page = parseInt(liu_btn.dataset.page, 10);
    if (!liu_page || liu_page === liu_state.page) return;

    liu_state.page = liu_page;
    liu_update_url();
    liu_load(true);
  });

  /* ---------- 搜索请求 ---------- */
  function liu_set_summary() {
    if (!liu_search_summary) return;
    liu_search_summary.classList.remove('liu_list_summary--hide');
    liu_search_summary.innerHTML = '搜索“<strong>' + liu_escape(liu_state.kw) +
      '</strong>” · 共 <strong>' + liu_state.total + '</strong> 件商品';
  }

  async function liu_load(liu_scroll_top) {
    if (!liu_state.kw) return;

    const liu_seq = ++liu_state.seq;

    liu_search_grid.innerHTML = liu_skeleton(liu_state.size);
    liu_search_pager.innerHTML = '';
    if (liu_search_summary) {
      liu_search_summary.classList.remove('liu_list_summary--hide');
      liu_search_summary.textContent = '正在搜索…';
    }
    if (liu_search_hint) liu_search_hint.hidden = true;

    if (liu_scroll_top) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    try {
      const liu_url = '/api/liu_product/search?kw=' + encodeURIComponent(liu_state.kw) +
        '&page=' + liu_state.page + '&size=' + liu_state.size;
      console.log('[liu_search] 请求地址：', liu_url);

      const liu_data = await liu_api(liu_url);
      console.log('[liu_search] 搜索结果：', liu_data);

      if (liu_seq !== liu_state.seq) return;

      const liu_list = liu_data && Array.isArray(liu_data.liu_list) ? liu_data.liu_list : [];
      liu_state.total = liu_data && liu_data.liu_total !== undefined ? Number(liu_data.liu_total) || 0 : 0;

      if (!liu_list.length) {
        liu_search_grid.innerHTML = liu_empty_html('没有找到相关商品', 'ri-search-eye-line');
        liu_search_summary.innerHTML = '搜索“<strong>' + liu_escape(liu_state.kw) +
          '</strong>” · 共 <strong>0</strong> 件商品';
        liu_search_pager.innerHTML = '';
        liu_toast('没有找到相关商品', 'warning');
        return;
      }

      liu_search_grid.innerHTML = liu_list.map(liu_card_html).join('');
      liu_set_summary();
      liu_render_pager();
    } catch (liu_error) {
      if (liu_seq !== liu_state.seq) return;

      console.error('[liu_search] 搜索失败：', liu_error);
      liu_search_grid.innerHTML = liu_empty_html('搜索失败，请稍后重试', 'ri-wifi-off-line');
      if (liu_search_summary) liu_search_summary.textContent = '搜索失败';
      liu_search_pager.innerHTML = '';
      liu_toast(liu_error.message || '搜索失败', 'error');
    }
  }

  function liu_do_search(liu_kw, liu_page, liu_scroll_top) {
    const liu_keyword = String(liu_kw == null ? '' : liu_kw).trim();
    if (!liu_keyword) {
      liu_toast('请输入搜索关键词', 'warning');
      if (liu_search_input) liu_search_input.focus();
      return;
    }

    liu_state.kw = liu_keyword;
    liu_state.page = liu_page || 1;
    if (liu_search_input) liu_search_input.value = liu_keyword;

    liu_save_history(liu_keyword);
    liu_render_history();
    if (liu_search_hint) liu_search_hint.hidden = true;
    liu_update_url();
    liu_load(liu_scroll_top);
  }

  /* ---------- 回到初始状态 ---------- */
  function liu_show_idle() {
    liu_state.kw = '';
    liu_state.page = 1;
    liu_state.total = 0;
    liu_state.seq++;

    if (liu_search_grid) liu_search_grid.innerHTML = '';
    if (liu_search_pager) liu_search_pager.innerHTML = '';
    if (liu_search_summary) liu_search_summary.classList.add('liu_list_summary--hide');
    if (liu_search_hint) liu_search_hint.hidden = false;

    liu_render_history();
    try {
      window.history.replaceState(null, '', 'search.html');
    } catch (liu_error) {
      console.warn('[liu_search] 重置地址栏失败：', liu_error);
    }
  }

  /* ---------- 初始化 ---------- */
  function liu_init() {
    if (typeof liu_renderTabbar === 'function') {
      liu_renderTabbar('search');
      liu_update_cart_badge();
    }

    const liu_back = document.getElementById('liu_search_back');
    if (liu_back) {
      liu_back.addEventListener('click', function () {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = 'index.html';
        }
      });
    }

    if (liu_search_btn) {
      liu_search_btn.addEventListener('click', function () {
        liu_do_search(liu_search_input.value, 1, true);
      });
    }

    if (liu_search_input) {
      liu_search_input.addEventListener('keydown', function (liu_event) {
        if (liu_event.key === 'Enter') {
          liu_event.preventDefault();
          liu_do_search(liu_search_input.value, 1, true);
        }
      });

      liu_search_input.addEventListener('input', function () {
        if (!liu_search_input.value.trim()) {
          liu_show_idle();
        }
      });
    }

    liu_render_history();

    if (liu_state.kw) {
      if (liu_search_input) liu_search_input.value = liu_state.kw;
      liu_save_history(liu_state.kw);
      liu_render_history();
      if (liu_search_hint) liu_search_hint.hidden = true;
      liu_update_url();
      liu_load(false);
    } else {
      if (liu_search_hint) liu_search_hint.hidden = false;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', liu_init);
  } else {
    liu_init();
  }
})();