/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：购物车交互（读取 liu_cart、勾选/全选、数量增减、删除、合计、模拟结算）
 * 约束：只读写 liu_cart 中既定的 6 个字段，不改变元素结构
 */
(function (liu_window, liu_document) {
  'use strict';

  const LIU_CART_KEY = 'liu_cart';
  const LIU_QTY_MIN = 1;
  const LIU_QTY_MAX = 99;

  const liu_state = {
    liu_items: []
  };

  const liu_els = {
    list: null,
    empty: null,
    bar: null,
    all: null,
    allCheck: null,
    total: null,
    selectedTip: null,
    checkout: null,
    topCount: null,
    modal: null,
    modalCount: null,
    modalTotal: null,
    modalClose: null,
    modalContinue: null
  };

  function liu_cache_elements() {
    liu_els.list = liu_document.getElementById('liu_cart_list');
    liu_els.empty = liu_document.getElementById('liu_cart_empty');
    liu_els.bar = liu_document.getElementById('liu_cart_bar');
    liu_els.all = liu_document.getElementById('liu_cart_all');
    liu_els.allCheck = liu_document.getElementById('liu_cart_all_check');
    liu_els.total = liu_document.getElementById('liu_cart_total');
    liu_els.selectedTip = liu_document.getElementById('liu_cart_selected_tip');
    liu_els.checkout = liu_document.getElementById('liu_cart_checkout');
    liu_els.topCount = liu_document.getElementById('liu_cart_top_count');
    liu_els.modal = liu_document.getElementById('liu_cart_modal');
    liu_els.modalCount = liu_document.getElementById('liu_cart_modal_count');
    liu_els.modalTotal = liu_document.getElementById('liu_cart_modal_total');
    liu_els.modalClose = liu_document.getElementById('liu_cart_modal_close');
    liu_els.modalContinue = liu_document.getElementById('liu_cart_modal_continue');
  }

  /**
   * 归一化单条购物车数据，输出结构与首页/详情页写入时保持一致
   * @param {object} liu_raw
   */
  function liu_normalize_item(liu_raw) {
    if (!liu_raw || typeof liu_raw !== 'object') return null;

    const liu_id = parseInt(liu_raw.liu_product_id, 10);
    if (!Number.isFinite(liu_id) || liu_id <= 0) return null;

    let liu_qty = parseInt(liu_raw.liu_quantity, 10);
    if (!Number.isFinite(liu_qty) || liu_qty < LIU_QTY_MIN) liu_qty = LIU_QTY_MIN;
    if (liu_qty > LIU_QTY_MAX) liu_qty = LIU_QTY_MAX;

    const liu_raw_checked = liu_raw.liu_checked;
    const liu_checked = !(liu_raw_checked === false || liu_raw_checked === 0 || liu_raw_checked === '0');

    return {
      liu_product_id: liu_id,
      liu_title: String(liu_raw.liu_title == null ? '' : liu_raw.liu_title),
      liu_price: liu_raw.liu_price == null ? 0 : liu_raw.liu_price,
      liu_cover: String(liu_raw.liu_cover == null ? '' : liu_raw.liu_cover),
      liu_quantity: liu_qty,
      liu_checked: liu_checked
    };
  }

  function liu_read_cart() {
    try {
      const liu_raw = liu_window.localStorage.getItem(LIU_CART_KEY);
      const liu_list = liu_raw ? JSON.parse(liu_raw) : [];
      if (!Array.isArray(liu_list)) return [];
      return liu_list.map(liu_normalize_item).filter(Boolean);
    } catch (liu_error) {
      console.warn('[liu_cart] 读取购物车失败：', liu_error);
      return [];
    }
  }

  function liu_save_cart() {
    try {
      liu_window.localStorage.setItem(LIU_CART_KEY, JSON.stringify(liu_state.liu_items));
      console.log('[liu_cart] 已写入 localStorage：', liu_state.liu_items);
    } catch (liu_error) {
      console.error('[liu_cart] 保存购物车失败：', liu_error);
      liu_toast('购物车保存失败', 'error');
    }
  }

  function liu_summarize() {
    let liu_total_qty = 0;
    let liu_selected_qty = 0;
    let liu_selected_amount = 0;

    liu_state.liu_items.forEach(function (liu_item) {
      liu_total_qty += liu_item.liu_quantity;
      if (liu_item.liu_checked) {
        liu_selected_qty += liu_item.liu_quantity;
        liu_selected_amount += Number(liu_item.liu_price || 0) * liu_item.liu_quantity;
      }
    });

    return {
      liu_total_qty: liu_total_qty,
      liu_selected_qty: liu_selected_qty,
      liu_selected_amount: liu_selected_amount,
      liu_all_checked: liu_state.liu_items.length > 0 && liu_state.liu_items.every(function (liu_item) {
        return liu_item.liu_checked;
      })
    };
  }

  function liu_item_html(liu_item, liu_index) {
    const liu_id = liu_item.liu_product_id;
    const liu_title = liu_item.liu_title || '未命名商品';
    const liu_cover = liu_item.liu_cover
      ? '<img src="' + liu_escape(liu_item.liu_cover) + '" alt="' + liu_escape(liu_title) + '" loading="lazy">'
      : '<i class="ri-image-line"></i>';
    const liu_checked_class = liu_item.liu_checked ? ' liu_user_check--on' : '';
    const liu_checked_attr = liu_item.liu_checked ? 'true' : 'false';
    const liu_minus_disabled = liu_item.liu_quantity <= LIU_QTY_MIN ? ' disabled' : '';
    const liu_plus_disabled = liu_item.liu_quantity >= LIU_QTY_MAX ? ' disabled' : '';

    return '<article class="liu_cart_item">' +
      '<button class="liu_user_check' + liu_checked_class + '" type="button" role="checkbox" aria-checked="' +
        liu_checked_attr + '" aria-label="选择商品" data-action="toggle" data-index="' + liu_index + '">' +
        '<i class="ri-check-line"></i>' +
      '</button>' +
      '<a class="liu_cart_cover" href="detail.html?id=' + liu_id + '" aria-label="查看商品详情">' + liu_cover + '</a>' +
      '<div class="liu_cart_info">' +
        '<div class="liu_cart_title_row">' +
          '<p class="liu_cart_title">' + liu_escape(liu_title) + '</p>' +
          '<button class="liu_cart_remove" type="button" aria-label="删除商品" data-action="remove" data-index="' + liu_index + '">' +
            '<i class="ri-delete-bin-6-line"></i>' +
          '</button>' +
        '</div>' +
        '<div class="liu_cart_price_row">' +
          '<span class="liu_price liu_cart_price">' + liu_money(liu_item.liu_price) + '</span>' +
          '<div class="liu_cart_stepper">' +
            '<button class="liu_cart_step" type="button" aria-label="减少数量" data-action="minus" data-index="' +
              liu_index + '"' + liu_minus_disabled + '><i class="ri-subtract-line"></i></button>' +
            '<span class="liu_cart_qty">' + liu_item.liu_quantity + '</span>' +
            '<button class="liu_cart_step" type="button" aria-label="增加数量" data-action="plus" data-index="' +
              liu_index + '"' + liu_plus_disabled + '><i class="ri-add-line"></i></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function liu_update_tabbar_badge(liu_total_qty) {
    const liu_tab_item = liu_document.querySelector('.liu_tabbar_item[href="cart.html"]');
    if (!liu_tab_item) return;

    let liu_badge = liu_tab_item.querySelector('.liu_badge');

    if (liu_total_qty > 0) {
      if (!liu_badge) {
        liu_badge = liu_document.createElement('span');
        liu_badge.className = 'liu_badge';
        liu_tab_item.appendChild(liu_badge);
      }
      liu_badge.textContent = liu_total_qty > 99 ? '99+' : String(liu_total_qty);
    } else if (liu_badge) {
      liu_badge.remove();
    }
  }

  function liu_refresh_bar() {
    const liu_sum = liu_summarize();

    if (liu_els.total) liu_els.total.textContent = liu_money(liu_sum.liu_selected_amount);
    if (liu_els.selectedTip) liu_els.selectedTip.textContent = '已选 ' + liu_sum.liu_selected_qty + ' 件';
    if (liu_els.topCount) liu_els.topCount.textContent = '共 ' + liu_sum.liu_total_qty + ' 件';

    if (liu_els.allCheck) {
      liu_els.allCheck.className = 'liu_user_check' + (liu_sum.liu_all_checked ? ' liu_user_check--on' : '');
      liu_els.allCheck.setAttribute('aria-checked', liu_sum.liu_all_checked ? 'true' : 'false');
    }

    if (liu_els.bar) liu_els.bar.hidden = liu_state.liu_items.length === 0;

    liu_update_tabbar_badge(liu_sum.liu_total_qty);
  }

  function liu_render() {
    const liu_items = liu_state.liu_items;

    if (liu_els.list) {
      liu_els.list.innerHTML = liu_items.map(liu_item_html).join('');
      liu_els.list.hidden = liu_items.length === 0;
    }
    if (liu_els.empty) liu_els.empty.hidden = liu_items.length > 0;

    liu_refresh_bar();
  }

  function liu_open_modal() {
    const liu_sum = liu_summarize();
    if (liu_sum.liu_selected_qty <= 0) {
      liu_toast('请先勾选要结算的商品', 'error');
      return;
    }

    if (liu_els.modalCount) liu_els.modalCount.textContent = liu_sum.liu_selected_qty + ' 件';
    if (liu_els.modalTotal) liu_els.modalTotal.textContent = liu_money(liu_sum.liu_selected_amount);
    if (liu_els.modal) {
      liu_els.modal.classList.add('liu_modal--show');
      liu_els.modal.setAttribute('aria-hidden', 'false');
    }
    liu_document.body.style.overflow = 'hidden';
  }

  function liu_close_modal() {
    if (liu_els.modal) {
      liu_els.modal.classList.remove('liu_modal--show');
      liu_els.modal.setAttribute('aria-hidden', 'true');
    }
    liu_document.body.style.overflow = '';
  }

  function liu_handle_action(liu_action, liu_index) {
    const liu_item = liu_state.liu_items[liu_index];
    if (!liu_item) return;

    if (liu_action === 'toggle') {
      liu_item.liu_checked = !liu_item.liu_checked;
    } else if (liu_action === 'minus') {
      if (liu_item.liu_quantity <= LIU_QTY_MIN) return;
      liu_item.liu_quantity -= 1;
    } else if (liu_action === 'plus') {
      if (liu_item.liu_quantity >= LIU_QTY_MAX) {
        liu_toast('单件商品最多 ' + LIU_QTY_MAX + ' 件', 'warning');
        return;
      }
      liu_item.liu_quantity += 1;
    } else if (liu_action === 'remove') {
      liu_state.liu_items.splice(liu_index, 1);
      liu_toast('已从购物车删除', 'success');
    } else {
      return;
    }

    liu_save_cart();
    liu_render();
  }

  function liu_init_events() {
    if (liu_els.list) {
      liu_els.list.addEventListener('click', function (liu_event) {
        const liu_button = liu_event.target.closest('[data-action]');
        if (!liu_button) return;

        const liu_index = parseInt(liu_button.getAttribute('data-index'), 10);
        const liu_action = liu_button.getAttribute('data-action');
        if (!Number.isFinite(liu_index)) return;
        liu_handle_action(liu_action, liu_index);
      });
    }

    if (liu_els.all) {
      liu_els.all.addEventListener('click', function () {
        if (!liu_state.liu_items.length) return;

        const liu_all_checked = liu_state.liu_items.every(function (liu_item) {
          return liu_item.liu_checked;
        });

        liu_state.liu_items.forEach(function (liu_item) {
          liu_item.liu_checked = !liu_all_checked;
        });

        liu_save_cart();
        liu_render();
      });
    }

    if (liu_els.checkout) {
      liu_els.checkout.addEventListener('click', liu_open_modal);
    }

    if (liu_els.modalClose) {
      liu_els.modalClose.addEventListener('click', function () {
        liu_close_modal();
        liu_toast('演示结算完成，未接入真实支付', 'success');
      });
    }

    if (liu_els.modalContinue) {
      liu_els.modalContinue.addEventListener('click', liu_close_modal);
    }

    if (liu_els.modal) {
      liu_els.modal.addEventListener('click', function (liu_event) {
        if (liu_event.target === liu_els.modal) liu_close_modal();
      });
    }

    liu_document.addEventListener('keydown', function (liu_event) {
      if (liu_event.key === 'Escape') liu_close_modal();
    });
  }

  liu_cache_elements();
  liu_state.liu_items = liu_read_cart();
  console.log('[liu_cart] 初始化购物车：', liu_state.liu_items);

  liu_renderTabbar('cart');
  liu_init_events();
  liu_render();
})(window, document);