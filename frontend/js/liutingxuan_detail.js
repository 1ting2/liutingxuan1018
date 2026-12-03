/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：淘宝移动端模仿 - 详情页逻辑（URL 取 id、多图切换、收藏、加入购物车、立即购买、浏览行为、热销推荐）
 */
(function () {
  'use strict';

  const LIU_CART_KEY = 'liu_cart';
  const LIU_PRODUCT_ID = liu_qs('id');

  const liu_skeleton_box = document.getElementById('liu_detail_skeleton');
  const liu_content = document.getElementById('liu_detail_content');
  const liu_empty_box = document.getElementById('liu_detail_empty');
  const liu_gallery = document.getElementById('liu_detail_gallery');
  const liu_track = document.getElementById('liu_detail_track');
  const liu_dots = document.getElementById('liu_detail_dots');
  const liu_counter = document.getElementById('liu_detail_counter');
  const liu_prev = document.getElementById('liu_detail_prev');
  const liu_next = document.getElementById('liu_detail_next');
  const liu_fav_btn = document.getElementById('liu_detail_fav');
  const liu_fav_icon = document.getElementById('liu_fav_icon');
  const liu_fav_text = document.getElementById('liu_fav_text');
  const liu_recommend_grid = document.getElementById('liu_detail_recommend');

  let liu_product = null;
  let liu_favorited = false;
  let liu_gallery_index = 0;
  let liu_gallery_count = 0;
  let liu_touch_start_x = 0;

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

    return '<a class="liu_goods_card" href="detail.html?id=' + encodeURIComponent(liu_item.liu_id) + '">' +
      '<div class="liu_goods_cover">' +
        '<img class="liu_goods_img" src="' + liu_cover + '" alt="' + liu_title + '" loading="lazy" ' +
          'onerror="this.onerror=null;this.src=\'images/product-01.jpg\'">' +
      '</div>' +
      '<div class="liu_goods_info">' +
        '<h3 class="liu_goods_title">' + liu_title + '</h3>' +
        '<div class="liu_goods_meta">' +
          '<span class="liu_price">' + liu_money(liu_price) + '</span>' +
          '<span class="liu_goods_sales">已售 ' + liu_sales_text(liu_item.liu_sales) + '</span>' +
        '</div>' +
      '</div>' +
    '</a>';
  }

  /* ---------- 购物车 ---------- */
  function liu_read_cart() {
    try {
      const liu_raw = window.localStorage.getItem(LIU_CART_KEY);
      const liu_list = JSON.parse(liu_raw || '[]');
      return Array.isArray(liu_list) ? liu_list : [];
    } catch (liu_error) {
      console.warn('[liu_detail] 读取购物车失败：', liu_error);
      return [];
    }
  }

  function liu_write_cart(liu_list) {
    try {
      window.localStorage.setItem(LIU_CART_KEY, JSON.stringify(liu_list));
      return true;
    } catch (liu_error) {
      console.error('[liu_detail] 写入购物车失败：', liu_error);
      return false;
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

  function liu_add_to_cart() {
    if (!liu_product) {
      liu_toast('商品信息加载中，请稍候', 'warning');
      return false;
    }

    const liu_cart = liu_read_cart();
    const liu_pid = Number(liu_product.liu_id);
    const liu_found = liu_cart.find(function (liu_item) {
      return String(liu_item.liu_product_id) === String(liu_pid);
    });

    if (liu_found) {
      liu_found.liu_quantity = (parseInt(liu_found.liu_quantity, 10) || 0) + 1;
    } else {
      liu_cart.push({
        liu_product_id: liu_pid,
        liu_title: liu_product.liu_title,
        liu_price: Number(liu_product.liu_price) || 0,
        liu_cover: liu_product.liu_cover,
        liu_quantity: 1,
        liu_checked: true
      });
    }

    if (!liu_write_cart(liu_cart)) {
      liu_toast('加入购物车失败，请检查浏览器存储', 'error');
      return false;
    }

    liu_update_cart_badge();
    return true;
  }

  /* ---------- 图片区 ---------- */
  function liu_gallery_go(liu_target) {
    if (!liu_gallery_count) return;

    liu_gallery_index = (liu_target % liu_gallery_count + liu_gallery_count) % liu_gallery_count;
    liu_track.style.transform = 'translateX(-' + (liu_gallery_index * 100) + '%)';
    if (liu_counter) {
      liu_counter.textContent = (liu_gallery_index + 1) + '/' + liu_gallery_count;
    }
    Array.prototype.forEach.call(liu_dots.querySelectorAll('.liu_detail_dot'), function (liu_dot, liu_index) {
      liu_dot.className = 'liu_detail_dot' +
        (liu_index === liu_gallery_index ? ' liu_detail_dot--active' : '');
    });
  }

  function liu_render_gallery(liu_item) {
    const liu_raw = liu_item.liu_images || liu_item.liu_cover || '';
    let liu_images = String(liu_raw).split(',').map(function (liu_src) {
      return liu_src.trim();
    }).filter(Boolean);

    if (!liu_images.length) liu_images = ['images/product-01.jpg'];

    liu_gallery_count = liu_images.length;

    liu_track.innerHTML = liu_images.map(function (liu_src) {
      return '<div class="liu_detail_slide">' +
        '<img src="' + liu_escape(liu_src) + '" alt="' + liu_escape(liu_item.liu_title) + '" ' +
          'onerror="this.onerror=null;this.src=\'images/product-01.jpg\'">' +
      '</div>';
    }).join('');

    liu_dots.innerHTML = liu_images.map(function (liu_src, liu_index) {
      return '<button class="liu_detail_dot' + (liu_index === 0 ? ' liu_detail_dot--active' : '') +
        '" type="button" data-index="' + liu_index + '" aria-label="第 ' + (liu_index + 1) + ' 张"></button>';
    }).join('');

    const liu_single = liu_images.length <= 1;
    if (liu_prev) liu_prev.style.display = liu_single ? 'none' : 'flex';
    if (liu_next) liu_next.style.display = liu_single ? 'none' : 'flex';
    if (liu_counter) liu_counter.style.display = liu_single ? 'none' : 'block';

    liu_gallery_index = 0;
    liu_gallery_go(0);
  }

  function liu_init_gallery() {
    if (!liu_gallery) return;

    if (liu_prev) {
      liu_prev.addEventListener('click', function () {
        liu_gallery_go(liu_gallery_index - 1);
      });
    }
    if (liu_next) {
      liu_next.addEventListener('click', function () {
        liu_gallery_go(liu_gallery_index + 1);
      });
    }
    liu_dots.addEventListener('click', function (liu_event) {
      const liu_dot = liu_event.target.closest('.liu_detail_dot');
      if (!liu_dot) return;
      liu_gallery_go(parseInt(liu_dot.dataset.index, 10) || 0);
    });

    liu_gallery.addEventListener('touchstart', function (liu_event) {
      if (liu_event.touches && liu_event.touches.length) {
        liu_touch_start_x = liu_event.touches[0].clientX;
      }
    }, { passive: true });

    liu_gallery.addEventListener('touchend', function (liu_event) {
      if (!liu_event.changedTouches || !liu_event.changedTouches.length) return;
      const liu_delta = liu_event.changedTouches[0].clientX - liu_touch_start_x;
      if (Math.abs(liu_delta) > 40) {
        liu_gallery_go(liu_gallery_index + (liu_delta < 0 ? 1 : -1));
      }
    });
  }

  /* ---------- 收藏 ---------- */
  function liu_paint_favorite() {
    if (liu_fav_btn) {
      liu_fav_btn.classList.toggle('liu_detail_action--active', liu_favorited);
    }
    if (liu_fav_icon) {
      liu_fav_icon.className = liu_favorited ? 'ri-star-fill' : 'ri-star-line';
    }
    if (liu_fav_text) {
      liu_fav_text.textContent = liu_favorited ? '已收藏' : '收藏';
    }
  }

  async function liu_load_favorite_state() {
    if (!liu_getToken() || !liu_product) return;

    try {
      const liu_list = await liu_api('/api/liu_favorite/list');
      console.log('[liu_detail] 收藏列表：', liu_list);

      if (Array.isArray(liu_list)) {
        liu_favorited = liu_list.some(function (liu_item) {
          return String(liu_item.liu_id) === String(liu_product.liu_id);
        });
        liu_paint_favorite();
      }
    } catch (liu_error) {
      console.warn('[liu_detail] 收藏状态查询失败：', liu_error);
    }
  }

  async function liu_toggle_favorite() {
    if (!liu_product) {
      liu_toast('商品信息加载中，请稍候', 'warning');
      return;
    }

    if (!liu_getToken()) {
      const liu_redirect = 'detail.html?id=' + liu_product.liu_id;
      window.location.href = 'login.html?liu_redirect=' + encodeURIComponent(liu_redirect);
      return;
    }

    try {
      const liu_data = await liu_api('/api/liu_favorite/toggle', {
        method: 'POST',
        auth: true,
        body: { liu_product_id: Number(liu_product.liu_id) }
      });
      console.log('[liu_detail] 收藏切换：', liu_data);

      liu_favorited = !!(liu_data && liu_data.liu_favorited);
      liu_paint_favorite();
      liu_toast(liu_favorited ? '收藏成功' : '已取消收藏', liu_favorited ? 'success' : 'info');
    } catch (liu_error) {
      console.error('[liu_detail] 收藏操作失败：', liu_error);
      liu_toast(liu_error.message || '收藏操作失败', 'error');
    }
  }

  /* ---------- 浏览行为 ---------- */
  async function liu_post_view() {
    try {
      const liu_data = await liu_api('/api/liu_behavior/view', {
        method: 'POST',
        body: { liu_product_id: Number(liu_product.liu_id) }
      });
      console.log('[liu_detail] 浏览行为：', liu_data);
    } catch (liu_error) {
      console.warn('[liu_detail] 浏览行为记录失败（不影响浏览）：', liu_error);
    }
  }

  /* ---------- 热销推荐 ---------- */
  async function liu_load_hot() {
    if (!liu_recommend_grid) return;
    liu_recommend_grid.innerHTML = liu_skeleton(4);

    try {
      const liu_list = await liu_api('/api/liu_product/hot?size=6');
      console.log('[liu_detail] 热销推荐：', liu_list);

      const liu_filtered = (Array.isArray(liu_list) ? liu_list : []).filter(function (liu_item) {
        return String(liu_item.liu_id) !== String(liu_product.liu_id);
      }).slice(0, 4);

      if (!liu_filtered.length) {
        liu_recommend_grid.innerHTML = liu_empty_html('暂无热销推荐', 'ri-fire-line');
        liu_toast('暂无热销推荐', 'warning');
        return;
      }

      liu_recommend_grid.innerHTML = liu_filtered.map(liu_card_html).join('');
    } catch (liu_error) {
      console.error('[liu_detail] 热销推荐加载失败：', liu_error);
      liu_recommend_grid.innerHTML = liu_empty_html('热销推荐加载失败', 'ri-wifi-off-line');
      liu_toast(liu_error.message || '热销推荐加载失败', 'error');
    }
  }

  /* ---------- 详情渲染 ---------- */
  function liu_render_detail(liu_item) {
    const liu_price = Number(liu_item.liu_price) || 0;
    const liu_origin = Number(liu_item.liu_original_price) || 0;

    const liu_price_el = document.getElementById('liu_detail_price');
    const liu_origin_el = document.getElementById('liu_detail_origin');
    const liu_discount_el = document.getElementById('liu_detail_discount');
    const liu_title_el = document.getElementById('liu_detail_title');
    const liu_subtitle_el = document.getElementById('liu_detail_subtitle');
    const liu_desc_el = document.getElementById('liu_detail_desc');
    const liu_chips_el = document.getElementById('liu_detail_chips');

    if (liu_price_el) liu_price_el.textContent = liu_money(liu_price);
    if (liu_title_el) liu_title_el.textContent = liu_item.liu_title || '商品详情';

    if (liu_origin_el) {
      if (liu_origin > liu_price) {
        liu_origin_el.textContent = liu_money(liu_origin);
        liu_origin_el.style.display = '';
      } else {
        liu_origin_el.style.display = 'none';
      }
    }

    if (liu_discount_el) {
      if (liu_origin > liu_price) {
        liu_discount_el.textContent = '省' + liu_money(liu_origin - liu_price) + '元';
        liu_discount_el.style.display = '';
      } else {
        liu_discount_el.style.display = 'none';
      }
    }

    if (liu_subtitle_el) {
      liu_subtitle_el.textContent = liu_item.liu_subtitle || '';
      liu_subtitle_el.style.display = liu_item.liu_subtitle ? '' : 'none';
    }

    const liu_sales_el = document.getElementById('liu_detail_sales');
    const liu_stock_el = document.getElementById('liu_detail_stock');
    const liu_category_el = document.getElementById('liu_detail_category');
    if (liu_sales_el) liu_sales_el.textContent = liu_sales_text(liu_item.liu_sales);
    if (liu_stock_el) liu_stock_el.textContent = liu_sales_text(liu_item.liu_stock);
    if (liu_category_el) liu_category_el.textContent = liu_item.liu_category_name || '未分类';

    const liu_chips = [];
    if (liu_item.liu_category_name) liu_chips.push(liu_item.liu_category_name);
    String(liu_item.liu_tags || '').split(',').forEach(function (liu_tag) {
      const liu_text = liu_tag.trim();
      if (liu_text) liu_chips.push(liu_text);
    });
    if (liu_chips_el) {
      liu_chips_el.innerHTML = liu_chips.map(function (liu_text) {
        return '<span class="liu_detail_chip">' + liu_escape(liu_text) + '</span>';
      }).join('');
    }

    if (liu_desc_el) {
      liu_desc_el.textContent = liu_item.liu_detail || liu_item.liu_subtitle || '暂无详细描述';
    }

    liu_render_gallery(liu_item);
    document.title = (liu_item.liu_title || '商品详情') + ' - 淘宝';
  }

  function liu_show_error(liu_message) {
    if (liu_skeleton_box) liu_skeleton_box.hidden = true;
    if (liu_content) liu_content.hidden = true;
    if (liu_empty_box) {
      liu_empty_box.hidden = false;
      const liu_text = liu_empty_box.querySelector('p');
      if (liu_text) liu_text.textContent = liu_message;
    }
    liu_toast(liu_message, 'error');
  }

  /* ---------- 加载 ---------- */
  async function liu_load_detail() {
    if (!LIU_PRODUCT_ID) {
      liu_show_error('缺少商品 id，无法查看详情');
      return;
    }

    try {
      const liu_data = await liu_api('/api/liu_product/detail?id=' + encodeURIComponent(LIU_PRODUCT_ID));
      console.log('[liu_detail] 商品详情：', liu_data);

      if (!liu_data || !liu_data.liu_id) {
        throw new Error('商品不存在或已下架');
      }

      liu_product = liu_data;
      liu_render_detail(liu_product);

      if (liu_skeleton_box) liu_skeleton_box.hidden = true;
      if (liu_content) liu_content.hidden = false;
      if (liu_empty_box) liu_empty_box.hidden = true;

      liu_post_view();
      liu_load_favorite_state();
      liu_load_hot();
    } catch (liu_error) {
      console.error('[liu_detail] 详情加载失败：', liu_error);
      liu_show_error(liu_error.message || '商品详情加载失败');
    }
  }

  /* ---------- 初始化 ---------- */
  function liu_init() {
    if (typeof liu_renderTabbar === 'function') {
      liu_renderTabbar('detail');
      liu_update_cart_badge();
    }

    const liu_back = document.getElementById('liu_detail_back');
    if (liu_back) {
      liu_back.addEventListener('click', function () {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = 'index.html';
        }
      });
    }

    if (liu_fav_btn) liu_fav_btn.addEventListener('click', liu_toggle_favorite);

    const liu_service = document.getElementById('liu_detail_service');
    if (liu_service) {
      liu_service.addEventListener('click', function () {
        liu_toast('客服小蜜正在赶来的路上', 'info');
      });
    }

    const liu_add_btn = document.getElementById('liu_detail_add_cart');
    if (liu_add_btn) {
      liu_add_btn.addEventListener('click', function () {
        if (liu_add_to_cart()) {
          liu_toast('已加入购物车', 'success');
        }
      });
    }

    const liu_buy_btn = document.getElementById('liu_detail_buy');
    if (liu_buy_btn) {
      liu_buy_btn.addEventListener('click', function () {
        if (liu_add_to_cart()) {
          window.location.href = 'cart.html';
        }
      });
    }

    liu_init_gallery();
    liu_load_detail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', liu_init);
  } else {
    liu_init();
  }
})();