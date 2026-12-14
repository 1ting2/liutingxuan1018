/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：淘宝移动端模仿 - 前端公共层（接口请求、登录态、提示、底部导航、骨架屏、粒子背景）
 * 约束：原生 ES6，浏览器全局使用，不依赖任何第三方库；函数与常量统一 liu_ / LIU_ 前缀
 */
(function (liu_window, liu_document) {
  'use strict';

  const LIU_API_BASE = (liu_window.location.port === '9325' ? '' : 'http://localhost:9325');
  const LIU_TOKEN_KEY = 'liu_token';
  const LIU_USER_KEY = 'liu_user';

  /* 后端不可用时使用的本地兜底数据（与数据库当前商品一致） */
  const LIU_FALLBACK_DATA = {
    liu_categories: [
      { liu_id: 1, liu_name: '数码家电', liu_icon: 'ri-smartphone-line' },
      { liu_id: 2, liu_name: '服饰鞋包', liu_icon: 'ri-shirt-line' },
      { liu_id: 3, liu_name: '食品生鲜', liu_icon: 'ri-apple-line' },
      { liu_id: 4, liu_name: '家居日用', liu_icon: 'ri-home-4-line' },
      { liu_id: 5, liu_name: '美妆个护', liu_icon: 'ri-magic-line' },
      { liu_id: 6, liu_name: '运动户外', liu_icon: 'ri-basketball-line' },
      { liu_id: 7, liu_name: '图书文具', liu_icon: 'ri-book-open-line' },
      { liu_id: 8, liu_name: '母婴玩具', liu_icon: 'ri-bear-smile-line' }
    ],
    liu_products: [
      { liu_id: 5, liu_category_id: 6, liu_title: '轻量缓震跑步鞋', liu_subtitle: '透气飞织鞋面 · 回弹中底 · 防滑耐磨', liu_price: '259.00', liu_original_price: '399.00', liu_cover: 'images/product-05.jpg', liu_sales: 5820, liu_stock: 1200, liu_tags: '跑步鞋,缓震,透气', liu_category_name: '运动户外' },
      { liu_id: 11, liu_category_id: 2, liu_title: '简约石英腕表', liu_subtitle: '蓝宝石镜面 · 30 米防水 · 真皮表带', liu_price: '299.00', liu_original_price: '459.00', liu_cover: 'images/product-11.jpg', liu_sales: 4380, liu_stock: 2000, liu_tags: '手表,石英,简约', liu_category_name: '服饰鞋包' },
      { liu_id: 2, liu_category_id: 1, liu_title: '轻办公静音无线鼠标', liu_subtitle: '2.4G 无线连接 · 静音微动 · 人体工学设计', liu_price: '89.00', liu_original_price: '129.00', liu_cover: 'images/product-02.jpg', liu_sales: 3560, liu_stock: 999, liu_tags: '无线鼠标,静音,办公', liu_category_name: '数码家电' },
      { liu_id: 7, liu_category_id: 2, liu_title: '轻量防泼水双肩背包', liu_subtitle: '15.6 英寸电脑仓 · 防泼水面料 · 大容量', liu_price: '169.00', liu_original_price: '239.00', liu_cover: 'images/product-07.jpg', liu_sales: 3240, liu_stock: 1500, liu_tags: '双肩包,防泼水,通勤', liu_category_name: '服饰鞋包' },
      { liu_id: 9, liu_category_id: 4, liu_title: '北欧简约护眼台灯', liu_subtitle: '无频闪 · 三档色温 · 触控调光', liu_price: '129.00', liu_original_price: '189.00', liu_cover: 'images/product-09.jpg', liu_sales: 2760, liu_stock: 700, liu_tags: '台灯,护眼,北欧', liu_category_name: '家居日用' },
      { liu_id: 3, liu_category_id: 1, liu_title: '87 键机械键盘 白光版', liu_subtitle: '热插拔轴体 · 白色背光 · 全键无冲', liu_price: '199.00', liu_original_price: '259.00', liu_cover: 'images/product-03.jpg', liu_sales: 2140, liu_stock: 800, liu_tags: '机械键盘,87键,白光', liu_category_name: '数码家电' },
      { liu_id: 6, liu_category_id: 2, liu_title: '纯棉宽松圆领短袖 T 恤', liu_subtitle: '260g 重磅纯棉 · 不易变形 · 三色可选', liu_price: '59.00', liu_original_price: '99.00', liu_cover: 'images/product-06.jpg', liu_sales: 1860, liu_stock: 600, liu_tags: 'T恤,纯棉,短袖', liu_category_name: '服饰鞋包' },
      { liu_id: 8, liu_category_id: 3, liu_title: '云南小粒咖啡豆 500g', liu_subtitle: '中度烘焙 · 坚果可可风味 · 新鲜烘焙', liu_price: '59.90', liu_original_price: '79.00', liu_cover: 'images/product-08.jpg', liu_sales: 1420, liu_stock: 900, liu_tags: '咖啡豆,中度烘焙,云南', liu_category_name: '食品生鲜' },
      { liu_id: 1, liu_category_id: 1, liu_title: '智能降噪蓝牙耳机 Pro', liu_subtitle: '主动降噪 长续航 蓝牙5.3', liu_price: '299.00', liu_original_price: '499.00', liu_cover: 'images/product-01.jpg', liu_sales: 1280, liu_stock: 500, liu_tags: '蓝牙耳机,主动降噪,长续航', liu_category_name: '数码家电' },
      { liu_id: 10, liu_category_id: 4, liu_title: '现代简约休闲单椅', liu_subtitle: '实木框架 · 高回弹坐垫 · 可拆洗', liu_price: '399.00', liu_original_price: '599.00', liu_cover: 'images/product-10.jpg', liu_sales: 1180, liu_stock: 360, liu_tags: '休闲椅,单人沙发,简约', liu_category_name: '家居日用' }
    ]
  };

  let liu_toast_timer = 0;
  let liu_toast_el = null;

  /**
   * 统一接口请求
   * @param {string} liu_path 接口路径，如 /api/liu_products
   * @param {{method?: string, body?: object|null, auth?: boolean}} liu_options
   * @returns {Promise<any>} 返回响应体中的 data
   */
  async function liu_api(liu_path, liu_options = {}) {
    const liu_method = (liu_options.method || 'GET').toUpperCase();
    const liu_body = liu_options.body == null ? null : liu_options.body;
    const liu_need_auth = liu_options.auth === true;
    const liu_token = liu_getToken();
    const liu_headers = { 'Content-Type': 'application/json' };

    if (liu_token) {
      liu_headers.Authorization = 'Bearer ' + liu_token;
    }

    if (liu_need_auth && !liu_token) {
      liu_toast('请先登录', 'error');
      throw new Error('未登录');
    }

    const liu_url = LIU_API_BASE + liu_path;
    // GitHub Pages 打开时后端可能刚启动：GET 请求自动重试，等待后端连接数据库就绪
    const liu_retry_count = liu_method === 'GET' ? 10 : 0;

    for (let liu_attempt = 0; liu_attempt <= liu_retry_count; liu_attempt += 1) {
      let liu_res = null;
      try {
        liu_res = await fetch(liu_url, {
          method: liu_method,
          headers: liu_headers,
          body: liu_body === null ? null : JSON.stringify(liu_body)
        });
      } catch (liu_error) {
        if (liu_attempt < liu_retry_count) {
          console.warn('[liu_api] 后端未就绪，' + (liu_attempt + 1) + '/' + liu_retry_count + ' 次重试：' + liu_path);
          await new Promise(function (liu_resolve) { setTimeout(liu_resolve, 800); });
          continue;
        }
        console.error('[liu_api] 请求异常：', liu_error);
        throw liu_error;
      }

      let liu_json = null;
      try {
        liu_json = await liu_res.json();
      } catch (liu_parse_error) {
        liu_json = null;
      }

      console.log('[liu_api]', liu_method, liu_url, liu_json);

      if (liu_res.status === 401 || (liu_json && Number(liu_json.code) === 401)) {
        liu_clearToken();
        liu_setUser(null);
        liu_toast('登录已过期，请重新登录', 'error');
        throw new Error((liu_json && liu_json.msg) || '登录已过期');
      }

      if (!liu_res.ok) {
        throw new Error((liu_json && liu_json.msg) || '请求失败（' + liu_res.status + '）');
      }

      if (liu_json && liu_json.code !== undefined && Number(liu_json.code) !== 0) {
        throw new Error(liu_json.msg || '操作失败');
      }

      return liu_json && liu_json.data !== undefined ? liu_json.data : liu_json;
    }
  }

  function liu_getToken() {
    try {
      return liu_window.localStorage.getItem(LIU_TOKEN_KEY) || '';
    } catch (liu_error) {
      console.warn('[liu_getToken]', liu_error);
      return '';
    }
  }

  function liu_setToken(liu_token) {
    try {
      if (liu_token) {
        liu_window.localStorage.setItem(LIU_TOKEN_KEY, String(liu_token));
      } else {
        liu_window.localStorage.removeItem(LIU_TOKEN_KEY);
      }
    } catch (liu_error) {
      console.warn('[liu_setToken]', liu_error);
    }
  }

  function liu_clearToken() {
    try {
      liu_window.localStorage.removeItem(LIU_TOKEN_KEY);
    } catch (liu_error) {
      console.warn('[liu_clearToken]', liu_error);
    }
  }

  function liu_setUser(liu_user) {
    try {
      if (liu_user) {
        liu_window.localStorage.setItem(LIU_USER_KEY, JSON.stringify(liu_user));
      } else {
        liu_window.localStorage.removeItem(LIU_USER_KEY);
      }
    } catch (liu_error) {
      console.warn('[liu_setUser]', liu_error);
    }
  }

  function liu_getUser() {
    try {
      const liu_raw = liu_window.localStorage.getItem(LIU_USER_KEY);
      return liu_raw ? JSON.parse(liu_raw) : null;
    } catch (liu_error) {
      console.warn('[liu_getUser]', liu_error);
      return null;
    }
  }

  function liu_isAdmin() {
    const liu_user = liu_getUser();
    if (!liu_user) return false;

    const liu_flag = liu_user.liu_is_admin;
    return liu_flag === 1 || liu_flag === '1' || liu_flag === true ||
      liu_user.is_admin === 1 || liu_user.isAdmin === true || liu_user.role === 'admin';
  }

  function liu_logout() {
    liu_setToken('');
    liu_setUser(null);
    liu_toast('已退出登录', 'success');
  }

  function liu_money(liu_number) {
    const liu_value = Number(liu_number);
    return (Number.isFinite(liu_value) ? liu_value : 0).toFixed(2);
  }

  function liu_escape(liu_string) {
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

  function liu_qs(liu_name) {
    return new URLSearchParams(liu_window.location.search).get(liu_name) || '';
  }

  function liu_toast(liu_message, liu_type) {
    const liu_kind = liu_type || 'info';

    if (!liu_toast_el) {
      liu_toast_el = liu_document.createElement('div');
      liu_document.body.appendChild(liu_toast_el);
    }

    liu_toast_el.className = 'liu_toast' + (liu_kind === 'info' ? '' : ' liu_toast--' + liu_kind);
    liu_toast_el.textContent = String(liu_message == null ? '' : liu_message);
    liu_toast_el.style.display = 'block';
    liu_toast_el.style.animation = 'none';
    void liu_toast_el.offsetWidth;
    liu_toast_el.style.animation = '';

    liu_window.clearTimeout(liu_toast_timer);

    const liu_delay = liu_kind === 'error' ? 2600 : liu_kind === 'success' ? 1600 : 2000;
    liu_toast_timer = liu_window.setTimeout(function () {
      if (liu_toast_el) {
        liu_toast_el.style.display = 'none';
      }
    }, liu_delay);
  }

  /**
   * 渲染 PC 端站点头部与页脚（底部 tabbar 保留在 DOM 中但隐藏）
   * @param {string} liu_active_key 当前页面标识：index/list/search/detail/cart/profile
   */
  function liu_renderTabbar(liu_active_key) {
    const liu_container = liu_document.querySelector('.liu_tabbar');
    if (!liu_container) return;

    /* PC 端不再使用底部导航 */
    liu_container.hidden = true;
    liu_container.style.display = 'none';

    if (liu_document.querySelector('.liu_pc_header')) return;

    const liu_alias = {
      index: 'index',
      list: 'list',
      search: 'list',
      detail: 'index',
      cart: 'cart',
      profile: 'profile'
    };
    const liu_current = liu_alias[liu_active_key] || 'index';

    const liu_items = [
      { liu_key: 'index', liu_text: '首页', liu_href: 'index.html' },
      { liu_key: 'list', liu_text: '全部商品', liu_href: 'list.html' },
      { liu_key: 'cart', liu_text: '购物车', liu_href: 'cart.html' },
      { liu_key: 'profile', liu_text: '我的淘宝', liu_href: 'profile.html' },
      { liu_key: 'ai', liu_text: 'AI 导购', liu_href: 'ai-assistant.html' }
    ];

    const liu_link_html = liu_items.map(function (liu_item) {
      const liu_active_class = liu_item.liu_key === liu_current ? ' liu_tabbar_active' : '';
      return '<a class="liu_pc_link liu_tabbar_item' + liu_active_class + '" href="' + liu_item.liu_href + '">' +
        liu_item.liu_text + '</a>';
    }).join('');

    const liu_user = liu_getUser();
    let liu_user_html = '<a class="liu_pc_user_link" href="login.html">登录</a>' +
      '<span class="liu_pc_user_split">/</span>' +
      '<a class="liu_pc_user_link" href="register.html">注册</a>';

    if (liu_user) {
      const liu_name = liu_user.liu_nickname || liu_user.liu_phone || '淘宝用户';
      liu_user_html = '<a class="liu_pc_user_name" href="profile.html"><i class="ri-user-3-line"></i>' +
        liu_escape(liu_name) + '</a>' +
        '<button class="liu_pc_user_link liu_pc_user_logout" type="button">退出</button>';
    }

    const liu_kw = liu_qs('kw');
    const liu_header = liu_document.createElement('header');
    liu_header.className = 'liu_pc_header';
    liu_header.innerHTML =
      '<div class="liu_pc_header_inner">' +
        '<a class="liu_pc_logo" href="index.html" aria-label="淘宝首页"><i class="ri-taobao-fill"></i><span>淘宝</span></a>' +
        '<nav class="liu_pc_links" aria-label="主导航">' + liu_link_html + '</nav>' +
        '<form class="liu_pc_search" role="search">' +
          '<input class="liu_pc_search_input" type="search" placeholder="搜索宝贝 / 品牌 / 分类" autocomplete="off" value="' + liu_escape(liu_kw) + '">' +
          '<button class="liu_pc_search_btn" type="submit"><i class="ri-search-line"></i><span>搜索</span></button>' +
        '</form>' +
        '<div class="liu_pc_user">' + liu_user_html + '</div>' +
      '</div>';

    liu_document.body.insertBefore(liu_header, liu_document.body.firstChild);

    /* 头部搜索 */
    const liu_form = liu_header.querySelector('.liu_pc_search');
    if (liu_form) {
      liu_form.addEventListener('submit', function (liu_event) {
        liu_event.preventDefault();
        const liu_input = liu_header.querySelector('.liu_pc_search_input');
        const liu_value = liu_input ? liu_input.value.trim() : '';
        if (!liu_value) {
          liu_toast('请输入搜索关键词', 'warning');
          if (liu_input) liu_input.focus();
          return;
        }
        liu_window.location.href = 'search.html?kw=' + encodeURIComponent(liu_value);
      });
    }

    /* 退出登录 */
    const liu_logout_btn = liu_header.querySelector('.liu_pc_user_logout');
    if (liu_logout_btn) {
      liu_logout_btn.addEventListener('click', function () {
        liu_logout();
        liu_window.setTimeout(function () {
          liu_window.location.reload();
        }, 500);
      });
    }

    liu_renderPcFooter();
  }

  /**
   * 渲染 PC 端站点页脚
   */
  function liu_renderPcFooter() {
    if (liu_document.querySelector('.liu_pc_footer')) return;

    const liu_footer = liu_document.createElement('footer');
    liu_footer.className = 'liu_pc_footer';
    liu_footer.innerHTML =
      '<div class="liu_pc_footer_inner">' +
        '<div class="liu_pc_footer_cols">' +
          '<div class="liu_pc_footer_col"><h4>购物指南</h4>' +
            '<a href="list.html">全部商品</a><a href="search.html">搜索宝贝</a><a href="cart.html">购物车</a></div>' +
          '<div class="liu_pc_footer_col"><h4>账户服务</h4>' +
            '<a href="login.html">登录</a><a href="register.html">注册</a><a href="profile.html">个人中心</a></div>' +
          '<div class="liu_pc_footer_col"><h4>特色功能</h4>' +
            '<a href="ai-assistant.html">AI 导购</a><a href="list.html?sort=sales">热销榜单</a><a href="profile.html">我的收藏</a></div>' +
          '<div class="liu_pc_footer_col"><h4>关于项目</h4>' +
            '<span>淘宝网站模仿</span><span>原生前端 + Express</span><span>课程实践作品</span></div>' +
        '</div>' +
        '<p class="liu_pc_footer_copy">刘庭轩 · 24001011018 · 淘宝网站模仿课程项目</p>' +
      '</div>';

    liu_document.body.appendChild(liu_footer);
  }

  /**
   * 粒子网络背景动画
   * @param {string|HTMLCanvasElement} liu_canvas_id 画布 id 或元素
   * @returns {{liu_stop: function}|null} 可选停止句柄
   */
  function liu_initCanvas(liu_canvas_id) {
    const liu_canvas = typeof liu_canvas_id === 'string'
      ? liu_document.getElementById(liu_canvas_id)
      : liu_canvas_id;

    if (!liu_canvas || typeof liu_canvas.getContext !== 'function') return null;

    const liu_ctx = liu_canvas.getContext('2d');
    const LIU_LINK_DISTANCE = 120;
    const LIU_POINTER_DISTANCE = 150;

    const liu_state = {
      liu_width: 0,
      liu_height: 0,
      liu_dpr: Math.min(liu_window.devicePixelRatio || 1, 2),
      liu_particles: [],
      liu_pointer: { liu_x: -9999, liu_y: -9999 },
      liu_raf: 0,
      liu_stopped: false
    };

    function liu_build_particles() {
      const liu_area = liu_state.liu_width * liu_state.liu_height;
      const liu_count = Math.max(24, Math.min(Math.floor(liu_area / 16000), 70));
      const liu_particles = [];

      for (let liu_i = 0; liu_i < liu_count; liu_i++) {
        liu_particles.push({
          liu_x: Math.random() * liu_state.liu_width,
          liu_y: Math.random() * liu_state.liu_height,
          liu_vx: (Math.random() - 0.5) * 0.5,
          liu_vy: (Math.random() - 0.5) * 0.5,
          liu_r: Math.random() * 1.6 + 0.8
        });
      }

      liu_state.liu_particles = liu_particles;
    }

    function liu_resize() {
      const liu_rect = liu_canvas.getBoundingClientRect();
      const liu_width = Math.max(1, Math.round(liu_rect.width || liu_canvas.offsetWidth || 320));
      const liu_height = Math.max(1, Math.round(liu_rect.height || liu_canvas.offsetHeight || 200));

      liu_state.liu_width = liu_width;
      liu_state.liu_height = liu_height;
      liu_state.liu_dpr = Math.min(liu_window.devicePixelRatio || 1, 2);

      liu_canvas.width = Math.round(liu_width * liu_state.liu_dpr);
      liu_canvas.height = Math.round(liu_height * liu_state.liu_dpr);
      liu_canvas.style.width = liu_width + 'px';
      liu_canvas.style.height = liu_height + 'px';
      liu_ctx.setTransform(liu_state.liu_dpr, 0, 0, liu_state.liu_dpr, 0, 0);

      liu_build_particles();
    }

    function liu_update_particles() {
      const liu_particles = liu_state.liu_particles;

      for (let liu_i = 0; liu_i < liu_particles.length; liu_i++) {
        const liu_particle = liu_particles[liu_i];

        liu_particle.liu_x += liu_particle.liu_vx;
        liu_particle.liu_y += liu_particle.liu_vy;

        if (liu_particle.liu_x <= 0 || liu_particle.liu_x >= liu_state.liu_width) {
          liu_particle.liu_vx *= -1;
          liu_particle.liu_x = Math.max(0, Math.min(liu_state.liu_width, liu_particle.liu_x));
        }

        if (liu_particle.liu_y <= 0 || liu_particle.liu_y >= liu_state.liu_height) {
          liu_particle.liu_vy *= -1;
          liu_particle.liu_y = Math.max(0, Math.min(liu_state.liu_height, liu_particle.liu_y));
        }
      }
    }

    function liu_draw() {
      const liu_particles = liu_state.liu_particles;
      const liu_pointer = liu_state.liu_pointer;

      liu_ctx.clearRect(0, 0, liu_state.liu_width, liu_state.liu_height);

      for (let liu_i = 0; liu_i < liu_particles.length; liu_i++) {
        const liu_a = liu_particles[liu_i];

        for (let liu_j = liu_i + 1; liu_j < liu_particles.length; liu_j++) {
          const liu_b = liu_particles[liu_j];
          const liu_dx = liu_a.liu_x - liu_b.liu_x;
          const liu_dy = liu_a.liu_y - liu_b.liu_y;
          const liu_distance = Math.sqrt(liu_dx * liu_dx + liu_dy * liu_dy);

          if (liu_distance < LIU_LINK_DISTANCE) {
            const liu_alpha = (1 - liu_distance / LIU_LINK_DISTANCE) * 0.32;
            liu_ctx.beginPath();
            liu_ctx.moveTo(liu_a.liu_x, liu_a.liu_y);
            liu_ctx.lineTo(liu_b.liu_x, liu_b.liu_y);
            liu_ctx.strokeStyle = 'rgba(255, 122, 26, ' + liu_alpha.toFixed(3) + ')';
            liu_ctx.lineWidth = 1;
            liu_ctx.stroke();
          }
        }

        const liu_pdx = liu_a.liu_x - liu_pointer.liu_x;
        const liu_pdy = liu_a.liu_y - liu_pointer.liu_y;
        const liu_pointer_distance = Math.sqrt(liu_pdx * liu_pdx + liu_pdy * liu_pdy);

        if (liu_pointer_distance < LIU_POINTER_DISTANCE) {
          const liu_pointer_alpha = (1 - liu_pointer_distance / LIU_POINTER_DISTANCE) * 0.5;
          liu_ctx.beginPath();
          liu_ctx.moveTo(liu_a.liu_x, liu_a.liu_y);
          liu_ctx.lineTo(liu_pointer.liu_x, liu_pointer.liu_y);
          liu_ctx.strokeStyle = 'rgba(255, 80, 0, ' + liu_pointer_alpha.toFixed(3) + ')';
          liu_ctx.lineWidth = 1;
          liu_ctx.stroke();
        }
      }

      for (let liu_k = 0; liu_k < liu_particles.length; liu_k++) {
        const liu_particle = liu_particles[liu_k];
        liu_ctx.beginPath();
        liu_ctx.arc(liu_particle.liu_x, liu_particle.liu_y, liu_particle.liu_r, 0, Math.PI * 2);
        liu_ctx.fillStyle = 'rgba(255, 122, 26, 0.75)';
        liu_ctx.fill();
      }
    }

    function liu_loop() {
      if (liu_state.liu_stopped) return;

      liu_update_particles();
      liu_draw();
      liu_state.liu_raf = liu_window.requestAnimationFrame(liu_loop);
    }

    function liu_move_pointer(liu_event) {
      const liu_point = liu_event.touches && liu_event.touches.length ? liu_event.touches[0] : liu_event;
      const liu_rect = liu_canvas.getBoundingClientRect();

      liu_state.liu_pointer.liu_x = liu_point.clientX - liu_rect.left;
      liu_state.liu_pointer.liu_y = liu_point.clientY - liu_rect.top;
    }

    function liu_reset_pointer() {
      liu_state.liu_pointer.liu_x = -9999;
      liu_state.liu_pointer.liu_y = -9999;
    }

    function liu_on_visibility() {
      if (liu_document.hidden) {
        liu_window.cancelAnimationFrame(liu_state.liu_raf);
        liu_state.liu_raf = 0;
      } else if (!liu_state.liu_stopped && !liu_state.liu_raf) {
        liu_state.liu_raf = liu_window.requestAnimationFrame(liu_loop);
      }
    }

    function liu_stop() {
      liu_state.liu_stopped = true;
      liu_window.cancelAnimationFrame(liu_state.liu_raf);
      liu_state.liu_raf = 0;

      liu_window.removeEventListener('resize', liu_resize);
      liu_document.removeEventListener('visibilitychange', liu_on_visibility);
      liu_canvas.removeEventListener('pointermove', liu_move_pointer);
      liu_canvas.removeEventListener('pointerleave', liu_reset_pointer);
      liu_canvas.removeEventListener('touchmove', liu_move_pointer);
      liu_canvas.removeEventListener('touchend', liu_reset_pointer);
      liu_canvas.removeEventListener('touchcancel', liu_reset_pointer);
    }

    liu_window.addEventListener('resize', liu_resize);
    liu_document.addEventListener('visibilitychange', liu_on_visibility);
    liu_canvas.addEventListener('pointermove', liu_move_pointer);
    liu_canvas.addEventListener('pointerleave', liu_reset_pointer);
    liu_canvas.addEventListener('touchmove', liu_move_pointer, { passive: true });
    liu_canvas.addEventListener('touchend', liu_reset_pointer);
    liu_canvas.addEventListener('touchcancel', liu_reset_pointer);

    liu_resize();
    liu_state.liu_raf = liu_window.requestAnimationFrame(liu_loop);

    return { liu_stop: liu_stop };
  }

  function liu_skeleton(liu_count) {
    const liu_total = Math.max(1, parseInt(liu_count, 10) || 4);
    let liu_html = '';

    for (let liu_i = 0; liu_i < liu_total; liu_i++) {
      liu_html +=
        '<div class="liu_goods_card liu_skeleton_card">' +
          '<div class="liu_skeleton liu_skeleton--img"></div>' +
          '<div class="liu_goods_info">' +
            '<div class="liu_skeleton liu_skeleton--title"></div>' +
            '<div class="liu_skeleton liu_skeleton--text"></div>' +
            '<div class="liu_skeleton liu_skeleton--price"></div>' +
          '</div>' +
        '</div>';
    }

    return liu_html;
  }

  /* 暴露到浏览器全局 */
  liu_window.LIU_API_BASE = LIU_API_BASE;
  liu_window.LIU_TOKEN_KEY = LIU_TOKEN_KEY;
  liu_window.LIU_USER_KEY = LIU_USER_KEY;
  liu_window.LIU_FALLBACK_DATA = LIU_FALLBACK_DATA;
  liu_window.liu_api = liu_api;
  liu_window.liu_getToken = liu_getToken;
  liu_window.liu_setToken = liu_setToken;
  liu_window.liu_clearToken = liu_clearToken;
  liu_window.liu_setUser = liu_setUser;
  liu_window.liu_getUser = liu_getUser;
  liu_window.liu_isAdmin = liu_isAdmin;
  liu_window.liu_logout = liu_logout;
  liu_window.liu_money = liu_money;
  liu_window.liu_escape = liu_escape;
  liu_window.liu_qs = liu_qs;
  liu_window.liu_toast = liu_toast;
  liu_window.liu_renderTabbar = liu_renderTabbar;
  liu_window.liu_initCanvas = liu_initCanvas;
  liu_window.liu_skeleton = liu_skeleton;
})(window, document);