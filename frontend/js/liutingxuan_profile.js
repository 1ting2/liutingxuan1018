/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：个人中心交互（登录态展示、我的收藏、数据库状态、后台入口、退出登录）
 * 约束：复用 liutingxuan_common.js 的 liu_api / liu_getUser / liu_setUser / liu_isAdmin / liu_logout
 */
(function (liu_window, liu_document) {
  'use strict';

  const liu_els = {
    guest: null,
    user: null,
    avatar: null,
    nickname: null,
    phone: null,
    adminTag: null,
    adminRow: null,
    favCount: null,
    favScroll: null,
    favEmpty: null,
    logout: null,
    dbDot: null,
    dbText: null,
    dbMeta: null,
    dbRefresh: null
  };

  function liu_cache_elements() {
    liu_els.guest = liu_document.getElementById('liu_profile_guest');
    liu_els.user = liu_document.getElementById('liu_profile_user');
    liu_els.avatar = liu_document.getElementById('liu_profile_avatar');
    liu_els.nickname = liu_document.getElementById('liu_profile_nickname');
    liu_els.phone = liu_document.getElementById('liu_profile_phone');
    liu_els.adminTag = liu_document.getElementById('liu_profile_admin_tag');
    liu_els.adminRow = liu_document.getElementById('liu_profile_admin');
    liu_els.favCount = liu_document.getElementById('liu_fav_count');
    liu_els.favScroll = liu_document.getElementById('liu_fav_scroll');
    liu_els.favEmpty = liu_document.getElementById('liu_fav_empty');
    liu_els.logout = liu_document.getElementById('liu_profile_logout');
    liu_els.dbDot = liu_document.getElementById('liu_db_dot');
    liu_els.dbText = liu_document.getElementById('liu_db_text');
    liu_els.dbMeta = liu_document.getElementById('liu_db_meta');
    liu_els.dbRefresh = liu_document.getElementById('liu_db_refresh');
  }

  function liu_show_guest() {
    if (liu_els.guest) liu_els.guest.hidden = false;
    if (liu_els.user) liu_els.user.hidden = true;
  }

  function liu_show_user(liu_user) {
    const liu_nickname = (liu_user && liu_user.liu_nickname) || '淘宝用户';

    if (liu_els.guest) liu_els.guest.hidden = true;
    if (liu_els.user) liu_els.user.hidden = false;
    if (liu_els.avatar) liu_els.avatar.textContent = liu_nickname.trim().charAt(0) || '淘';
    if (liu_els.nickname) liu_els.nickname.textContent = liu_nickname;
    if (liu_els.phone) liu_els.phone.textContent = (liu_user && liu_user.liu_phone) || '未绑定手机号';

    const liu_admin = liu_isAdmin();
    if (liu_els.adminTag) liu_els.adminTag.hidden = !liu_admin;
    if (liu_els.adminRow) liu_els.adminRow.hidden = !liu_admin;
  }

  async function liu_load_me() {
    try {
      const liu_user = await liu_api('/api/liu_auth/me', { auth: true });
      console.log('[liu_profile] 当前用户：', liu_user);
      liu_setUser(liu_user);
      liu_show_user(liu_user);
    } catch (liu_error) {
      console.error('[liu_profile] 获取用户信息失败：', liu_error);
      if (!liu_getToken()) {
        liu_show_guest();
      }
    }
  }

  function liu_favorite_card(liu_item) {
    const liu_id = parseInt(liu_item.liu_id, 10);
    if (!Number.isFinite(liu_id) || liu_id <= 0) return '';

    const liu_title = liu_item.liu_title || '商品';
    const liu_cover = liu_item.liu_cover
      ? '<img src="' + liu_escape(liu_item.liu_cover) + '" alt="' + liu_escape(liu_title) + '" loading="lazy">'
      : '<i class="ri-image-line"></i>';

    return '<div class="liu_profile_fav_card">' +
      '<a class="liu_profile_fav_link" href="detail.html?id=' + liu_id + '">' +
        '<div class="liu_profile_fav_cover">' + liu_cover + '</div>' +
        '<p class="liu_profile_fav_title">' + liu_escape(liu_title) + '</p>' +
        '<p class="liu_profile_fav_price liu_price">' + liu_money(liu_item.liu_price) + '</p>' +
      '</a>' +
      '<button class="liu_profile_fav_remove" type="button" data-liu_id="' + liu_id + '" aria-label="取消收藏">' +
        '<i class="ri-heart-fill"></i>' +
      '</button>' +
    '</div>';
  }

  function liu_render_favorites(liu_list) {
    const liu_items = Array.isArray(liu_list) ? liu_list : [];

    if (liu_els.favCount) liu_els.favCount.textContent = liu_items.length + ' 件';
    if (liu_els.favScroll) liu_els.favScroll.hidden = liu_items.length === 0;
    if (liu_els.favEmpty) liu_els.favEmpty.hidden = liu_items.length > 0;

    if (liu_els.favScroll) {
      liu_els.favScroll.innerHTML = liu_items.map(liu_favorite_card).join('');
    }
  }

  async function liu_load_favorites() {
    if (liu_els.favScroll) {
      liu_els.favScroll.hidden = false;
      liu_els.favScroll.innerHTML = '<p class="liu_profile_fav_tip">加载中…</p>';
    }
    if (liu_els.favEmpty) liu_els.favEmpty.hidden = true;

    try {
      const liu_list = await liu_api('/api/liu_favorite/list', { auth: true });
      console.log('[liu_profile] 收藏列表：', liu_list);
      liu_render_favorites(liu_list);
    } catch (liu_error) {
      console.error('[liu_profile] 收藏加载失败：', liu_error);
      if (liu_els.favCount) liu_els.favCount.textContent = '--';
      if (liu_els.favScroll) {
        liu_els.favScroll.hidden = false;
        liu_els.favScroll.innerHTML = '<p class="liu_profile_fav_tip liu_profile_fav_tip--error">收藏加载失败：' +
          liu_escape(liu_error.message || '未知错误') + '</p>';
      }
      if (!liu_getToken()) {
        liu_show_guest();
      }
    }
  }

  async function liu_remove_favorite(liu_id, liu_button) {
    if (liu_button) liu_button.disabled = true;

    try {
      const liu_data = await liu_api('/api/liu_favorite/toggle', {
        method: 'POST',
        auth: true,
        body: { liu_product_id: liu_id }
      });
      console.log('[liu_profile] 取消收藏：', liu_data);
      liu_toast('已取消收藏', 'success');
      await liu_load_favorites();
    } catch (liu_error) {
      console.error('[liu_profile] 取消收藏失败：', liu_error);
      liu_toast(liu_error.message || '取消收藏失败', 'error');
      if (liu_button) liu_button.disabled = false;
    }
  }

  function liu_set_db_status(liu_state, liu_text, liu_meta) {
    if (liu_els.dbDot) liu_els.dbDot.className = 'liu_db_dot liu_db_dot--' + liu_state;
    if (liu_els.dbText) liu_els.dbText.textContent = liu_text || '';
    if (liu_els.dbMeta) liu_els.dbMeta.textContent = liu_meta || '';
  }

  async function liu_check_db() {
    liu_set_db_status('loading', '正在检测数据库连接…', '');

    try {
      const liu_data = await liu_api('/api/liu_db/ping');
      console.log('[liu_profile] 数据库状态：', liu_data);

      if (liu_data && liu_data.liu_connected) {
        const liu_version = liu_data.liu_version ? 'MySQL ' + liu_data.liu_version : 'MySQL 版本未知';
        const liu_database = liu_data.liu_database ? ' · 数据库 ' + liu_data.liu_database : '';
        liu_set_db_status('ok', '已连接', liu_version + liu_database);
      } else {
        liu_set_db_status('error', '连接失败：返回数据异常', '');
      }
    } catch (liu_error) {
      console.error('[liu_profile] 数据库检测失败：', liu_error);
      liu_set_db_status(
        'error',
        '连接失败：' + (liu_error.message || '未知错误'),
        '请确认 MySQL 服务已启动，并检查 backend/.env 中的数据库配置'
      );
    }
  }

  function liu_init_events() {
    if (liu_els.logout) {
      liu_els.logout.addEventListener('click', function () {
        liu_logout();
        liu_window.setTimeout(function () {
          liu_window.location.href = 'login.html';
        }, 260);
      });
    }

    if (liu_els.favScroll) {
      liu_els.favScroll.addEventListener('click', function (liu_event) {
        const liu_button = liu_event.target.closest('.liu_profile_fav_remove');
        if (!liu_button) return;

        liu_event.preventDefault();
        const liu_id = parseInt(liu_button.getAttribute('data-liu_id'), 10);
        if (!Number.isFinite(liu_id) || liu_id <= 0) return;
        liu_remove_favorite(liu_id, liu_button);
      });
    }

    if (liu_els.dbRefresh) {
      liu_els.dbRefresh.addEventListener('click', liu_check_db);
    }
  }

  liu_cache_elements();
  liu_init_events();
  liu_renderTabbar('profile');
  liu_check_db();

  if (liu_getToken()) {
    liu_show_user(liu_getUser());
    liu_load_favorites();
    liu_load_me();
  } else {
    liu_show_guest();
  }
})(window, document);