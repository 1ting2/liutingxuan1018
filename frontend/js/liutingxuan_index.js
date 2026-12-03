/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：淘宝移动端模仿 - 首页逻辑（轮播自动播放/指示点切换、分类金刚区、双列瀑布流、猜你喜欢、返回顶部、购物车角标）
 */
(function () {
  'use strict';

  const LIU_BANNER_INTERVAL = 3000;
  const LIU_CART_KEY = 'liu_cart';
  const LIU_PAGE_SIZE = 10;

  const liu_banner_track = document.getElementById('liu_banner_track');
  const liu_banner_dots = Array.prototype.slice.call(document.querySelectorAll('.liu_banner_dot'));
  const liu_category_nav = document.getElementById('liu_category_nav');
  const liu_goods_grid = document.getElementById('liu_goods_grid');
  const liu_recommend_grid = document.getElementById('liu_recommend_grid');
  const liu_recommend_tag = document.getElementById('liu_recommend_tag');
  const liu_search_input = document.getElementById('liu_index_kw');
  const liu_search_btn = document.getElementById('liu_index_search_btn');
  const liu_backtop = document.getElementById('liu_backtop');

  let liu_banner_index = 0;
  let liu_banner_timer = 0;

  /* ---------- 通用小工具 ---------- */
  function liu_empty_html(liu_text, liu_icon) {
    return '<div class="liu_empty"><i class="' + (liu_icon || 'ri-inbox-2-line') + '"></i><p>' +
      liu_escape(liu_text) + '</p></div>';
  }

  function liu_cover_url(liu_item) {
    const liu_cover = liu_item && liu_item.liu_cover ? String(liu_item.liu_cover) : '';
    return liu_cover || 'images/product-01.jpg';
  }

  function liu_sales_text(liu_number) {
    const liu_n = Number(liu_number) || 0;
    if (liu_n >= 10000) {
      return (liu_n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    }
    return String(liu_n);
  }

  function liu_product_id(liu_item) {
    return liu_item.liu_id !== undefined ? liu_item.liu_id : liu_item.liu_product_id;
  }

  function liu_card_html(liu_item) {
    const liu_id = liu_product_id(liu_item);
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

    return '<a class="liu_goods_card" href="detail.html?id=' + encodeURIComponent(liu_id) + '">' +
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

  /* ---------- 购物车角标 ---------- */
  function liu_read_cart() {
    try {
      const liu_raw = window.localStorage.getItem(LIU_CART_KEY);
      const liu_list = JSON.parse(liu_raw || '[]');
      return Array.isArray(liu_list) ? liu_list : [];
    } catch (liu_error) {
      console.warn('[liu_index] 读取购物车失败：', liu_error);
      return [];
    }
  }

  function liu_update_cart_badge() {
    const liu_total = liu_read_cart().reduce(function (liu_sum, liu_item) {
      return liu_sum + (parseInt(liu_item.liu_quantity, 10) || 0);
    }, 0);
    const liu_items = document.querySelectorAll('.liu_tabbar_item');
    const liu_cart_item = liu_items[2];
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

  /* ---------- 轮播 ---------- */
  function liu_banner_go(liu_target) {
    if (!liu_banner_track || !liu_banner_dots.length) return;
    const liu_count = liu_banner_dots.length;
    liu_banner_index = (liu_target % liu_count + liu_count) % liu_count;
    liu_banner_track.style.transform = 'translateX(-' + (liu_banner_index * 100) + '%)';

    liu_banner_dots.forEach(function (liu_dot, liu_index) {
      liu_dot.className = 'liu_banner_dot' + (liu_index === liu_banner_index ? ' liu_banner_dot--active' : '');
    });
  }

  function liu_banner_start() {
    liu_banner_stop();
    liu_banner_timer = window.setInterval(function () {
      liu_banner_go(liu_banner_index + 1);
    }, LIU_BANNER_INTERVAL);
  }

  function liu_banner_stop() {
    if (liu_banner_timer) {
      window.clearInterval(liu_banner_timer);
      liu_banner_timer = 0;
    }
  }

  function liu_init_banner() {
    if (!liu_banner_track) return;

    liu_banner_dots.forEach(function (liu_dot) {
      liu_dot.addEventListener('click', function () {
        liu_banner_go(parseInt(liu_dot.dataset.index, 10) || 0);
        liu_banner_start();
      });
    });

    const liu_banner = document.getElementById('liu_index_banner');
    if (liu_banner) {
      liu_banner.addEventListener('mouseenter', liu_banner_stop);
      liu_banner.addEventListener('mouseleave', liu_banner_start);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        liu_banner_stop();
      } else {
        liu_banner_start();
      }
    });

    liu_banner_go(0);
    liu_banner_start();
  }

  /* ---------- 分类金刚区 ---------- */
  async function liu_load_categories() {
    if (!liu_category_nav) return;
    liu_category_nav.innerHTML = '<div class="liu_empty"><i class="ri-loader-4-line"></i><p>分类加载中…</p></div>';

    try {
      const liu_list = await liu_api('/api/liu_category/list');
      console.log('[liu_index] 分类列表：', liu_list);

      if (!Array.isArray(liu_list) || !liu_list.length) {
        liu_category_nav.innerHTML = liu_empty_html('暂无分类数据', 'ri-apps-2-line');
        liu_toast('暂无分类数据', 'warning');
        return;
      }

      liu_category_nav.innerHTML = liu_list.slice(0, 10).map(function (liu_item) {
        const liu_icon = liu_item.liu_icon || 'ri-apps-2-line';
        return '<a class="liu_cat_item" href="list.html?liu_category_id=' + encodeURIComponent(liu_item.liu_id) + '">' +
          '<span class="liu_cat_icon"><i class="' + liu_escape(liu_icon) + '"></i></span>' +
          '<span class="liu_cat_name">' + liu_escape(liu_item.liu_name) + '</span>' +
        '</a>';
      }).join('');
    } catch (liu_error) {
      console.error('[liu_index] 分类加载失败：', liu_error);
      liu_category_nav.innerHTML = liu_empty_html('分类加载失败', 'ri-wifi-off-line');
      liu_toast(liu_error.message || '分类加载失败', 'error');
    }
  }

  /* ---------- 首页商品瀑布流 ---------- */
  async function liu_load_goods() {
    if (!liu_goods_grid) return;
    liu_goods_grid.innerHTML = liu_skeleton(10);

    try {
      const liu_data = await liu_api('/api/liu_product/list?page=1&size=' + LIU_PAGE_SIZE);
      console.log('[liu_index] 首页商品：', liu_data);

      const liu_list = liu_data && Array.isArray(liu_data.liu_list) ? liu_data.liu_list : [];
      if (!liu_list.length) {
        liu_goods_grid.innerHTML = liu_empty_html('暂无商品数据', 'ri-inbox-2-line');
        liu_toast('暂无商品数据', 'warning');
        return;
      }

      liu_goods_grid.innerHTML = liu_list.map(liu_card_html).join('');
    } catch (liu_error) {
      console.error('[liu_index] 首页商品加载失败：', liu_error);
      liu_goods_grid.innerHTML = liu_empty_html('商品加载失败，请稍后重试', 'ri-wifi-off-line');
      liu_toast(liu_error.message || '商品加载失败', 'error');
    }
  }

  /* ---------- 猜你喜欢（推荐接口失败回退热销） ---------- */
  async function liu_load_recommend() {
    if (!liu_recommend_grid) return;
    liu_recommend_grid.innerHTML = liu_skeleton(6);

    let liu_list = [];
    let liu_source = 'hot';

    try {
      const liu_data = await liu_api('/api/liu_recommend?size=6');
      console.log('[liu_index] 猜你喜欢：', liu_data);

      if (liu_data && Array.isArray(liu_data.liu_items)) {
        liu_list = liu_data.liu_items;
        liu_source = liu_data.liu_source || 'cf';
      } else if (Array.isArray(liu_data)) {
        liu_list = liu_data;
        liu_source = 'cf';
      }

      /* 推荐数据需包含商品标题才可渲染，否则回退热销 */
      liu_list = liu_list.filter(function (liu_item) {
        return liu_item && liu_item.liu_title && liu_product_id(liu_item) != null;
      });
    } catch (liu_error) {
      console.warn('[liu_index] 推荐接口不可用，回退热销：', liu_error);
    }

    if (!liu_list.length) {
      try {
        liu_list = await liu_api('/api/liu_product/hot?size=6');
        console.log('[liu_index] 热销兜底：', liu_list);
        liu_source = 'hot';
      } catch (liu_error) {
        console.error('[liu_index] 热销商品加载失败：', liu_error);
        liu_recommend_grid.innerHTML = liu_empty_html('猜你喜欢加载失败', 'ri-wifi-off-line');
        liu_toast(liu_error.message || '猜你喜欢加载失败', 'error');
        return;
      }
    }

    if (!Array.isArray(liu_list) || !liu_list.length) {
      liu_recommend_grid.innerHTML = liu_empty_html('暂无推荐商品', 'ri-heart-3-line');
      liu_toast('暂无推荐商品', 'warning');
      return;
    }

    if (liu_recommend_tag) {
      liu_recommend_tag.textContent = liu_source === 'hot' ? '热销兜底' : '猜你喜欢';
    }
    liu_recommend_grid.innerHTML = liu_list.slice(0, 6).map(liu_card_html).join('');
  }

  /* ---------- 搜索 ---------- */
  function liu_go_search() {
    const liu_kw = liu_search_input ? liu_search_input.value.trim() : '';
    if (!liu_kw) {
      liu_toast('请输入搜索关键词', 'warning');
      if (liu_search_input) liu_search_input.focus();
      return;
    }
    window.location.href = 'search.html?kw=' + encodeURIComponent(liu_kw);
  }

  /* ---------- 返回顶部 ---------- */
  function liu_init_backtop() {
    if (!liu_backtop) return;

    function liu_on_scroll() {
      const liu_top = window.pageYOffset || document.documentElement.scrollTop || 0;
      liu_backtop.classList.toggle('liu_backtop--show', liu_top > 320);
    }

    window.addEventListener('scroll', liu_on_scroll, { passive: true });
    liu_backtop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    liu_on_scroll();
  }

  /* ---------- 初始化 ---------- */
  function liu_init() {
    if (typeof liu_renderTabbar === 'function') {
      liu_renderTabbar('index');
      liu_update_cart_badge();
    }

    liu_init_banner();
    liu_init_backtop();

    if (liu_search_btn) liu_search_btn.addEventListener('click', liu_go_search);
    if (liu_search_input) {
      liu_search_input.addEventListener('keydown', function (liu_event) {
        if (liu_event.key === 'Enter') {
          liu_event.preventDefault();
          liu_go_search();
        }
      });
    }

    const liu_ai_fab = document.getElementById('liu_ai_fab');
    if (liu_ai_fab) {
      liu_ai_fab.addEventListener('click', function () {
        window.location.href = 'ai-assistant.html';
      });
    }

    if (typeof liu_initCanvas === 'function') {
      liu_initCanvas('liu_index_canvas');
    }

    liu_load_categories();
    liu_load_goods();
    liu_load_recommend();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', liu_init);
  } else {
    liu_init();
  }
})();