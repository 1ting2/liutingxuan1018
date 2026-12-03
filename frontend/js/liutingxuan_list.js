/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：淘宝移动端模仿 - 列表页逻辑（分类 tab 切换、排序切换、分页、URL 参数 liu_category_id / liu_kw）
 */
(function () {
  'use strict';

  const LIU_CART_KEY = 'liu_cart';
  const LIU_PAGE_SIZE = 10;
  const LIU_SORT_VALUES = ['', 'sales', 'price_asc', 'price_desc'];
  const LIU_SORT_TEXT = { '': '综合', sales: '销量', price_asc: '价格升序', price_desc: '价格降序' };

  const liu_cat_tabs = document.getElementById('liu_cat_tabs');
  const liu_sort_bar = document.getElementById('liu_sort_bar');
  const liu_list_title = document.getElementById('liu_list_title');
  const liu_list_summary = document.getElementById('liu_list_summary');
  const liu_list_grid = document.getElementById('liu_list_grid');
  const liu_list_pager = document.getElementById('liu_list_pager');

  const liu_url_sort = liu_qs('sort');
  const liu_url_category = liu_qs('liu_category_id');
  const liu_state = {
    page: parseInt(liu_qs('page'), 10) || 1,
    size: LIU_PAGE_SIZE,
    categoryId: /^\d+$/.test(liu_url_category) ? liu_url_category : '',
    kw: liu_qs('liu_kw'),
    sort: LIU_SORT_VALUES.indexOf(liu_url_sort) >= 0 ? liu_url_sort : '',
    total: 0,
    categories: [],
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
      console.warn('[liu_list] 读取购物车失败：', liu_error);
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

  /* ---------- 标题 / URL ---------- */
  function liu_category_name(liu_id) {
    const liu_found = liu_state.categories.find(function (liu_item) {
      return String(liu_item.liu_id) === String(liu_id);
    });
    return liu_found ? liu_found.liu_name : '';
  }

  function liu_update_title() {
    if (!liu_list_title) return;

    if (liu_state.kw) {
      liu_list_title.textContent = '搜索：' + liu_state.kw;
      return;
    }

    const liu_name = liu_state.categoryId ? liu_category_name(liu_state.categoryId) : '';
    liu_list_title.textContent = liu_name || '商品列表';
  }

  function liu_update_url() {
    const liu_params = new URLSearchParams();
    if (liu_state.categoryId) liu_params.set('liu_category_id', liu_state.categoryId);
    if (liu_state.kw) liu_params.set('liu_kw', liu_state.kw);
    if (liu_state.sort) liu_params.set('sort', liu_state.sort);
    if (liu_state.page > 1) liu_params.set('page', String(liu_state.page));

    const liu_query = liu_params.toString();
    try {
      window.history.replaceState(null, '', 'list.html' + (liu_query ? '?' + liu_query : ''));
    } catch (liu_error) {
      console.warn('[liu_list] 更新地址栏失败：', liu_error);
    }
  }

  /* ---------- 分类 tab ---------- */
  function liu_render_tabs() {
    if (!liu_cat_tabs) return;

    const liu_all_active = !liu_state.kw && !liu_state.categoryId;

    liu_cat_tabs.innerHTML =
      '<button class="liu_cat_tab' + (liu_all_active ? ' liu_cat_tab--active' : '') +
        '" type="button" data-category="">全部</button>' +
      liu_state.categories.map(function (liu_item) {
        const liu_active = !liu_state.kw && String(liu_item.liu_id) === String(liu_state.categoryId);
        return '<button class="liu_cat_tab' + (liu_active ? ' liu_cat_tab--active' : '') +
          '" type="button" data-category="' + encodeURIComponent(liu_item.liu_id) + '">' +
          liu_escape(liu_item.liu_name) + '</button>';
      }).join('');
  }

  async function liu_load_categories() {
    if (!liu_cat_tabs) return;

    try {
      const liu_list = await liu_api('/api/liu_category/list');
      console.log('[liu_list] 分类列表：', liu_list);

      liu_state.categories = Array.isArray(liu_list) ? liu_list : [];
      liu_render_tabs();
      liu_update_title();
      if (liu_state.total > 0) liu_update_summary();

      if (!liu_state.categories.length) {
        liu_toast('暂无分类数据', 'warning');
      }
    } catch (liu_error) {
      console.error('[liu_list] 分类加载失败：', liu_error);
      liu_state.categories = [];
      liu_render_tabs();
      liu_toast(liu_error.message || '分类加载失败', 'error');
    }
  }

  liu_cat_tabs.addEventListener('click', function (liu_event) {
    const liu_btn = liu_event.target.closest('.liu_cat_tab');
    if (!liu_btn) return;

    const liu_category = liu_btn.dataset.category || '';
    if (liu_category === liu_state.categoryId && !liu_state.kw) return;

    liu_state.categoryId = liu_category ? decodeURIComponent(liu_category) : '';
    liu_state.kw = '';
    liu_state.page = 1;
    liu_state.sort = '';

    liu_render_tabs();
    liu_render_sort();
    liu_update_title();
    liu_update_url();
    liu_load();
  });

  /* ---------- 排序 ---------- */
  function liu_render_sort() {
    if (!liu_sort_bar) return;

    Array.prototype.forEach.call(liu_sort_bar.querySelectorAll('.liu_sort_btn'), function (liu_btn) {
      liu_btn.classList.toggle('liu_sort_btn--active', liu_btn.dataset.sort === liu_state.sort);
    });
    liu_sort_bar.hidden = !!liu_state.kw;
  }

  liu_sort_bar.addEventListener('click', function (liu_event) {
    const liu_btn = liu_event.target.closest('.liu_sort_btn');
    if (!liu_btn) return;

    const liu_sort = liu_btn.dataset.sort || '';
    if (liu_sort === liu_state.sort) return;

    liu_state.sort = liu_sort;
    liu_state.page = 1;
    liu_render_sort();
    liu_update_url();
    liu_load(true);
  });

  /* ---------- 分页 ---------- */
  function liu_render_pager() {
    if (!liu_list_pager) return;

    const liu_pages = Math.max(1, Math.ceil(liu_state.total / liu_state.size));
    if (liu_state.total <= 0) {
      liu_list_pager.innerHTML = '';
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

    liu_list_pager.innerHTML = liu_html;
  }

  liu_list_pager.addEventListener('click', function (liu_event) {
    const liu_btn = liu_event.target.closest('.liu_pager_item');
    if (!liu_btn || liu_btn.disabled) return;

    const liu_page = parseInt(liu_btn.dataset.page, 10);
    if (!liu_page || liu_page === liu_state.page) return;

    liu_state.page = liu_page;
    liu_update_url();
    liu_load(true);
  });

  /* ---------- 列表数据 ---------- */
  function liu_build_url() {
    const liu_params = new URLSearchParams();
    liu_params.set('page', String(liu_state.page));
    liu_params.set('size', String(liu_state.size));

    if (liu_state.kw) {
      return '/api/liu_product/search?kw=' + encodeURIComponent(liu_state.kw) + '&' + liu_params.toString();
    }

    if (liu_state.categoryId) liu_params.set('liu_category_id', liu_state.categoryId);
    if (liu_state.sort) liu_params.set('sort', liu_state.sort);
    return '/api/liu_product/list?' + liu_params.toString();
  }

  function liu_update_summary() {
    if (!liu_list_summary) return;

    let liu_text = '';
    if (liu_state.kw) {
      liu_text = '搜索“<strong>' + liu_escape(liu_state.kw) + '</strong>” · 共 <strong>' +
        liu_state.total + '</strong> 件商品';
    } else {
      const liu_name = liu_state.categoryId ? liu_category_name(liu_state.categoryId) : '';
      liu_text = (liu_name ? liu_escape(liu_name) + ' · ' : '') +
        '共 <strong>' + liu_state.total + '</strong> 件商品 · 按' + LIU_SORT_TEXT[liu_state.sort] + '排序';
    }
    liu_list_summary.innerHTML = liu_text;
  }

  async function liu_load(liu_scroll_top) {
    const liu_seq = ++liu_state.seq;

    liu_list_grid.innerHTML = liu_skeleton(liu_state.size);
    liu_list_pager.innerHTML = '';
    if (liu_list_summary) liu_list_summary.textContent = '正在加载商品…';

    if (liu_scroll_top) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    try {
      const liu_url = liu_build_url();
      console.log('[liu_list] 请求地址：', liu_url);

      const liu_data = await liu_api(liu_url);
      console.log('[liu_list] 列表响应：', liu_data);

      if (liu_seq !== liu_state.seq) return;

      const liu_list = liu_data && Array.isArray(liu_data.liu_list) ? liu_data.liu_list : [];
      liu_state.total = liu_data && liu_data.liu_total !== undefined ? Number(liu_data.liu_total) || 0 : 0;

      if (!liu_list.length) {
        liu_list_grid.innerHTML = liu_empty_html(
          liu_state.kw ? '没有找到相关商品' : '暂无相关商品',
          'ri-inbox-2-line'
        );
        liu_list_summary.innerHTML = '共 <strong>0</strong> 件商品';
        liu_list_pager.innerHTML = '';
        liu_toast(liu_state.kw ? '没有找到相关商品' : '暂无相关商品', 'warning');
        return;
      }

      liu_list_grid.innerHTML = liu_list.map(liu_card_html).join('');
      liu_update_summary();
      liu_render_pager();
    } catch (liu_error) {
      if (liu_seq !== liu_state.seq) return;

      console.error('[liu_list] 商品列表加载失败：', liu_error);
      liu_list_grid.innerHTML = liu_empty_html('商品加载失败，请稍后重试', 'ri-wifi-off-line');
      liu_list_summary.innerHTML = '加载失败';
      liu_list_pager.innerHTML = '';
      liu_toast(liu_error.message || '商品加载失败', 'error');
    }
  }

  /* ---------- 初始化 ---------- */
  function liu_init() {
    if (typeof liu_renderTabbar === 'function') {
      liu_renderTabbar('list');
      liu_update_cart_badge();
    }

    const liu_back = document.getElementById('liu_list_back');
    if (liu_back) {
      liu_back.addEventListener('click', function () {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = 'index.html';
        }
      });
    }

    liu_render_sort();
    liu_render_tabs();
    liu_update_title();
    liu_load_categories();
    liu_load();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', liu_init);
  } else {
    liu_init();
  }
})();