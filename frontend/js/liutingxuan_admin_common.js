/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03
 * 说明：淘宝移动端模仿 - 后台管理公共脚本（接口请求、管理员登录态、布局、提示、分页、格式化）
 * 约束：原生 ES6，浏览器全局使用，不依赖第三方库；函数与变量统一 liu_admin 前缀
 */
(function (liu_window, liu_document) {
  'use strict';

  const LIU_ADMIN_TOKEN_KEY = 'liu_token';
  const LIU_ADMIN_USER_KEY = 'liu_user';
  const LIU_ADMIN_API_BASE = (liu_window.location.port === '9325' ? '' : 'http://localhost:9325');

  const liu_admin_nav = [
    { liu_key: 'dashboard', liu_label: '仪表盘', liu_icon: 'ri-dashboard-3-line', liu_href: 'dashboard.html', liu_desc: '平台核心数据总览' },
    { liu_key: 'product', liu_label: '商品管理', liu_icon: 'ri-shopping-bag-3-line', liu_href: 'product.html', liu_desc: '商品的查询、新增、编辑与删除' },
    { liu_key: 'category', liu_label: '分类管理', liu_icon: 'ri-apps-2-line', liu_href: 'category.html', liu_desc: '商品分类的维护与排序' },
    { liu_key: 'user', liu_label: '用户管理', liu_icon: 'ri-user-settings-line', liu_href: 'user.html', liu_desc: '平台用户与管理员权限管理' }
  ];

  let liu_admin_toast_el = null;
  let liu_admin_toast_timer = 0;

  function liu_admin_isLoginPage() {
    return /\/admin\/login\.html$/i.test(liu_window.location.pathname);
  }

  function liu_adminToken() {
    try {
      return liu_window.localStorage.getItem(LIU_ADMIN_TOKEN_KEY) || '';
    } catch (liu_error) {
      console.warn('[liu_adminToken]', liu_error);
      return '';
    }
  }

  function liu_adminSetToken(liu_token) {
    try {
      if (liu_token) {
        liu_window.localStorage.setItem(LIU_ADMIN_TOKEN_KEY, String(liu_token));
      } else {
        liu_window.localStorage.removeItem(LIU_ADMIN_TOKEN_KEY);
      }
    } catch (liu_error) {
      console.warn('[liu_adminSetToken]', liu_error);
    }
  }

  function liu_adminClearToken() {
    liu_adminSetToken('');
  }

  function liu_adminSetUser(liu_user) {
    try {
      if (liu_user) {
        liu_window.localStorage.setItem(LIU_ADMIN_USER_KEY, JSON.stringify(liu_user));
      } else {
        liu_window.localStorage.removeItem(LIU_ADMIN_USER_KEY);
      }
    } catch (liu_error) {
      console.warn('[liu_adminSetUser]', liu_error);
    }
  }

  function liu_adminUser() {
    try {
      const liu_raw = liu_window.localStorage.getItem(LIU_ADMIN_USER_KEY);
      return liu_raw ? JSON.parse(liu_raw) : null;
    } catch (liu_error) {
      console.warn('[liu_adminUser]', liu_error);
      return null;
    }
  }

  function liu_adminIsAdmin(liu_user) {
    return !!liu_user && Number(liu_user.liu_is_admin) === 1;
  }

  function liu_adminLogout() {
    liu_adminClearToken();
    liu_adminSetUser(null);
    liu_window.location.href = 'login.html';
  }

  /**
   * 统一后台接口请求
   * @param {string} liu_path 接口路径
   * @param {{method?: string, body?: object|null}} liu_options
   * @returns {Promise<any>} 响应体中的 data
   */
  async function liu_adminApi(liu_path, liu_options = {}) {
    const liu_method = (liu_options.method || 'GET').toUpperCase();
    const liu_body = liu_options.body == null ? null : liu_options.body;
    const liu_token = liu_adminToken();
    const liu_headers = { 'Content-Type': 'application/json' };
    const liu_url = LIU_ADMIN_API_BASE + liu_path;

    if (liu_token) {
      liu_headers.Authorization = 'Bearer ' + liu_token;
    }

    try {
      const liu_res = await fetch(liu_url, {
        method: liu_method,
        headers: liu_headers,
        body: liu_body === null ? null : JSON.stringify(liu_body)
      });

      let liu_json = null;
      try {
        liu_json = await liu_res.json();
      } catch (liu_parse_error) {
        liu_json = null;
      }

      console.log('[liu_adminApi]', liu_method, liu_url, liu_json);

      if (liu_res.status === 401 || (liu_json && Number(liu_json.code) === 401)) {
        liu_adminClearToken();
        liu_adminSetUser(null);
        if (!liu_admin_isLoginPage()) {
          liu_window.location.replace('login.html');
        }
        throw new Error((liu_json && liu_json.msg) || '登录已过期，请重新登录');
      }

      if (!liu_res.ok) {
        throw new Error((liu_json && liu_json.msg) || '请求失败（' + liu_res.status + '）');
      }

      if (liu_json && liu_json.code !== undefined && Number(liu_json.code) !== 0) {
        throw new Error(liu_json.msg || '操作失败');
      }

      return liu_json && liu_json.data !== undefined ? liu_json.data : liu_json;
    } catch (liu_error) {
      console.error('[liu_adminApi] 请求异常：', liu_error);
      throw liu_error;
    }
  }

  /**
   * 页面访问守卫：无 token 或非管理员时清理登录态并跳转登录页
   * @returns {boolean} 是否通过校验
   */
  function liu_adminGuard() {
    const liu_token = liu_adminToken();
    const liu_user = liu_adminUser();

    if (!liu_token || !liu_adminIsAdmin(liu_user)) {
      console.warn('[liu_adminGuard] 未登录或非管理员，跳转登录页');
      liu_adminClearToken();
      liu_adminSetUser(null);
      if (!liu_admin_isLoginPage()) {
        liu_window.location.replace('login.html');
      }
      return false;
    }

    return true;
  }

  function liu_adminMoney(liu_number) {
    const liu_value = Number(liu_number);
    return (Number.isFinite(liu_value) ? liu_value : 0).toFixed(2);
  }

  function liu_adminEscape(liu_string) {
    return String(liu_string == null ? '' : liu_string).replace(/[&<>"']/g, function (liu_char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[liu_char];
    });
  }

  function liu_adminDate(liu_value) {
    const liu_text = String(liu_value == null ? '' : liu_value);
    if (!liu_text) return '-';

    const liu_date = new Date(liu_text);
    if (Number.isNaN(liu_date.getTime())) {
      return liu_text.replace('T', ' ').slice(0, 19);
    }

    const liu_pad = function (liu_num) {
      return String(liu_num).padStart(2, '0');
    };

    return liu_date.getFullYear() + '-' + liu_pad(liu_date.getMonth() + 1) + '-' + liu_pad(liu_date.getDate()) +
      ' ' + liu_pad(liu_date.getHours()) + ':' + liu_pad(liu_date.getMinutes()) + ':' + liu_pad(liu_date.getSeconds());
  }

  /**
   * 商品封面路径转后台页面可访问路径（后台页面位于 /admin/，需加 ../ 前缀）
   * @param {string} liu_path 数据库中的图片路径
   */
  function liu_adminCover(liu_path) {
    const liu_raw = String(liu_path == null ? '' : liu_path).trim().replace(/\\/g, '/');
    if (!liu_raw) return '';
    if (/^(https?:)?\/\//i.test(liu_raw) || liu_raw.indexOf('data:') === 0) return liu_raw;
    if (liu_raw.charAt(0) === '/' || liu_raw.indexOf('../') === 0) return liu_raw;
    return '../' + liu_raw.replace(/^\.\//, '');
  }

  function liu_adminToast(liu_message, liu_type) {
    const liu_kind = liu_type || 'info';

    if (liu_admin_toast_el) {
      liu_admin_toast_el.remove();
      liu_admin_toast_el = null;
    }

    const liu_el = liu_document.createElement('div');
    liu_el.className = 'liu_admin_toast liu_admin_toast_' + liu_kind;
    liu_el.textContent = String(liu_message == null ? '' : liu_message);
    liu_document.body.appendChild(liu_el);
    liu_admin_toast_el = liu_el;

    liu_window.requestAnimationFrame(function () {
      liu_el.classList.add('liu_admin_toast_show');
    });

    liu_window.clearTimeout(liu_admin_toast_timer);
    liu_admin_toast_timer = liu_window.setTimeout(function () {
      liu_el.classList.remove('liu_admin_toast_show');
      liu_window.setTimeout(function () {
        if (liu_el.parentNode) liu_el.remove();
        if (liu_admin_toast_el === liu_el) liu_admin_toast_el = null;
      }, 240);
    }, liu_kind === 'error' ? 2800 : 2000);
  }

  /**
   * 渲染侧边栏与顶栏
   * @param {string} liu_active 当前页面 key：dashboard/product/category/user
   */
  function liu_adminLayout(liu_active) {
    const liu_sidebar = liu_document.getElementById('liu_adminSidebar');
    const liu_topbar = liu_document.getElementById('liu_adminTopbar');
    const liu_user = liu_adminUser() || {};
    const liu_active_item = liu_admin_nav.filter(function (liu_item) {
      return liu_item.liu_key === liu_active;
    })[0] || liu_admin_nav[0];

    if (liu_sidebar) {
      liu_sidebar.innerHTML =
        '<div class="liu_admin_logo">' +
          '<span class="liu_admin_logo_badge"><i class="ri-store-3-line"></i></span>' +
          '<span class="liu_admin_logo_text">' +
            '<strong>淘宝商城</strong>' +
            '<span>ADMIN CONSOLE</span>' +
          '</span>' +
        '</div>' +
        '<nav class="liu_admin_nav" aria-label="后台导航">' +
          '<div class="liu_admin_nav_group">管理中心</div>' +
          liu_admin_nav.map(function (liu_item) {
            const liu_active_class = liu_item.liu_key === liu_active_item.liu_key ? ' liu_admin_nav_item_active' : '';
            return '<a class="liu_admin_nav_item' + liu_active_class + '" href="' + liu_item.liu_href + '">' +
              '<i class="' + liu_item.liu_icon + '"></i>' +
              '<span>' + liu_item.liu_label + '</span>' +
              '</a>';
          }).join('') +
        '</nav>' +
        '<div class="liu_admin_sidebar_footer">' +
          '<div>刘庭轩 · 24001011018</div>' +
          '<div>淘宝移动端模仿课程项目</div>' +
        '</div>';
    }

    if (liu_topbar) {
      const liu_nickname = liu_adminEscape(liu_user.liu_nickname || '管理员');
      const liu_phone = liu_adminEscape(liu_user.liu_phone || '');
      const liu_initial = liu_adminEscape(String(liu_user.liu_nickname || '管').slice(0, 1));

      liu_topbar.innerHTML =
        '<div class="liu_admin_topbar_title">' +
          '<h1>' + liu_active_item.liu_label + '</h1>' +
          '<p>' + liu_active_item.liu_desc + '</p>' +
        '</div>' +
        '<a class="liu_admin_topbar_search" href="product.html" aria-label="前往商品搜索">' +
          '<i class="ri-search-line"></i><span>搜索商品 / 用户</span>' +
        '</a>' +
        '<div class="liu_admin_topbar_user">' +
          '<span class="liu_admin_avatar">' + liu_initial + '</span>' +
          '<span class="liu_admin_user_meta">' +
            '<strong>' + liu_nickname + '</strong>' +
            '<span>' + (liu_phone || '管理员') + '</span>' +
          '</span>' +
          '<button type="button" class="liu_admin_logout" id="liu_adminLogout">' +
            '<i class="ri-logout-box-r-line"></i><span>退出</span>' +
          '</button>' +
        '</div>';

      const liu_logout_btn = liu_document.getElementById('liu_adminLogout');
      if (liu_logout_btn) {
        liu_logout_btn.addEventListener('click', liu_adminLogout);
      }
    }

    const liu_title = liu_document.title;
    if (liu_title.indexOf(' - ') === -1) {
      liu_document.title = liu_active_item.liu_label + ' - 淘宝商城后台';
    }
  }

  /**
   * 渲染分页控件
   * @param {string|HTMLElement} liu_container 容器 id 或元素
   * @param {{page:number,size:number,total:number,onChange:function}} liu_options
   */
  function liu_adminPager(liu_container, liu_options) {
    const liu_box = typeof liu_container === 'string'
      ? liu_document.getElementById(liu_container)
      : liu_container;
    if (!liu_box) return;

    const liu_total = Math.max(0, Number(liu_options.total) || 0);
    const liu_size = Math.max(1, Number(liu_options.size) || 10);
    const liu_pages = Math.max(1, Math.ceil(liu_total / liu_size));
    const liu_page = Math.min(Math.max(1, Number(liu_options.page) || 1), liu_pages);

    const liu_items = [];
    if (liu_pages <= 7) {
      for (let liu_i = 1; liu_i <= liu_pages; liu_i += 1) liu_items.push(liu_i);
    } else {
      liu_items.push(1);
      const liu_start = Math.max(2, liu_page - 1);
      const liu_end = Math.min(liu_pages - 1, liu_page + 1);
      if (liu_start > 2) liu_items.push('...');
      for (let liu_i = liu_start; liu_i <= liu_end; liu_i += 1) liu_items.push(liu_i);
      if (liu_end < liu_pages - 1) liu_items.push('...');
      liu_items.push(liu_pages);
    }

    liu_box.innerHTML =
      '<span class="liu_admin_pager_info">共 ' + liu_total + ' 条 · 第 ' + liu_page + ' / ' + liu_pages + ' 页</span>' +
      '<div class="liu_admin_pager_btns">' +
        '<button type="button" class="liu_admin_page_btn" data-liu-page="' + (liu_page - 1) + '"' + (liu_page <= 1 ? ' disabled' : '') + '>上一页</button>' +
        liu_items.map(function (liu_item) {
          if (liu_item === '...') return '<span class="liu_admin_page_ellipsis">...</span>';
          const liu_active_class = liu_item === liu_page ? ' liu_admin_page_btn_active' : '';
          return '<button type="button" class="liu_admin_page_btn' + liu_active_class + '" data-liu-page="' + liu_item + '">' + liu_item + '</button>';
        }).join('') +
        '<button type="button" class="liu_admin_page_btn" data-liu-page="' + (liu_page + 1) + '"' + (liu_page >= liu_pages ? ' disabled' : '') + '>下一页</button>' +
      '</div>';

    liu_box.querySelectorAll('[data-liu-page]').forEach(function (liu_btn) {
      liu_btn.addEventListener('click', function () {
        const liu_target = Number(liu_btn.getAttribute('data-liu-page'));
        if (!Number.isFinite(liu_target) || liu_target < 1 || liu_target > liu_pages || liu_target === liu_page) return;
        if (typeof liu_options.onChange === 'function') {
          liu_options.onChange(liu_target);
        }
      });
    });
  }

  /* 暴露到浏览器全局 */
  liu_window.LIU_ADMIN_API_BASE = LIU_ADMIN_API_BASE;
  liu_window.liu_adminApi = liu_adminApi;
  liu_window.liu_adminToken = liu_adminToken;
  liu_window.liu_adminSetToken = liu_adminSetToken;
  liu_window.liu_adminClearToken = liu_adminClearToken;
  liu_window.liu_adminSetUser = liu_adminSetUser;
  liu_window.liu_adminUser = liu_adminUser;
  liu_window.liu_adminIsAdmin = liu_adminIsAdmin;
  liu_window.liu_adminLogout = liu_adminLogout;
  liu_window.liu_adminGuard = liu_adminGuard;
  liu_window.liu_adminMoney = liu_adminMoney;
  liu_window.liu_adminEscape = liu_adminEscape;
  liu_window.liu_adminDate = liu_adminDate;
  liu_window.liu_adminCover = liu_adminCover;
  liu_window.liu_adminToast = liu_adminToast;
  liu_window.liu_adminLayout = liu_adminLayout;
  liu_window.liu_adminPager = liu_adminPager;
})(window, document);