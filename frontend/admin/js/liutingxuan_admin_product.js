/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03
 * 说明：后台管理 - 商品管理逻辑（列表搜索分页、新增/编辑模态框、删除二次确认）
 */
(function () {
  'use strict';

  if (!liu_adminGuard()) return;

  liu_adminLayout('product');

  const liu_state = {
    liu_page: 1,
    liu_size: 10,
    liu_kw: '',
    liu_total: 0,
    liu_list: [],
    liu_categories: [],
    liu_editing_id: 0
  };

  const liu_tbody = document.getElementById('liuAdminProductTbody');
  const liu_summary = document.getElementById('liuAdminProductSummary');
  const liu_kw_input = document.getElementById('liuAdminProductKw');
  const liu_modal = document.getElementById('liuAdminProductModal');
  const liu_modal_title = document.getElementById('liuAdminProductModalTitle');
  const liu_form = document.getElementById('liuAdminProductForm');
  const liu_submit_btn = document.getElementById('liuAdminProductSubmit');
  const liu_category_select = document.getElementById('liuAdminProductCategory');

  const liu_field = {
    liu_id: document.getElementById('liuAdminProductId'),
    liu_title: document.getElementById('liuAdminProductTitle'),
    liu_subtitle: document.getElementById('liuAdminProductSubtitle'),
    liu_price: document.getElementById('liuAdminProductPrice'),
    liu_original_price: document.getElementById('liuAdminProductOriginalPrice'),
    liu_stock: document.getElementById('liuAdminProductStock'),
    liu_sales: document.getElementById('liuAdminProductSales'),
    liu_tags: document.getElementById('liuAdminProductTags'),
    liu_cover: document.getElementById('liuAdminProductCover'),
    liu_detail: document.getElementById('liuAdminProductDetail'),
    liu_status: document.getElementById('liuAdminProductStatus')
  };

  function liu_setText(liu_element, liu_text) {
    if (liu_element) liu_element.textContent = liu_text;
  }

  function liu_renderLoading() {
    liu_tbody.innerHTML = '<tr><td class="liu_admin_table_empty" colspan="8"><i class="ri-loader-4-line"></i>正在加载商品数据...</td></tr>';
  }

  function liu_renderError(liu_message) {
    liu_tbody.innerHTML = '<tr><td class="liu_admin_table_empty" colspan="8"><i class="ri-error-warning-line"></i>' +
      liu_adminEscape(liu_message) + '</td></tr>';
  }

  function liu_renderRows() {
    if (!liu_state.liu_list.length) {
      liu_tbody.innerHTML = '<tr><td class="liu_admin_table_empty" colspan="8"><i class="ri-inbox-line"></i>暂无商品数据</td></tr>';
      return;
    }

    liu_tbody.innerHTML = liu_state.liu_list.map(function (liu_item) {
      const liu_cover = liu_adminCover(liu_item.liu_cover);
      const liu_status = Number(liu_item.liu_status) === 0 ? 0 : 1;
      const liu_cover_html = liu_cover
        ? '<img class="liu_admin_cover" src="' + liu_adminEscape(liu_cover) + '" alt="商品封面" loading="lazy">'
        : '<div class="liu_admin_cover liu_admin_cover_empty"><i class="ri-image-line"></i></div>';

      return '<tr>' +
        '<td>' + liu_cover_html + '</td>' +
        '<td><div class="liu_admin_product_title" title="' + liu_adminEscape(liu_item.liu_title) + '">' + liu_adminEscape(liu_item.liu_title) + '</div></td>' +
        '<td class="liu_admin_nowrap">' + liu_adminEscape(liu_item.liu_category_name || '未分类') + '</td>' +
        '<td><span class="liu_admin_price">¥' + liu_adminMoney(liu_item.liu_price) + '</span></td>' +
        '<td>' + (Number(liu_item.liu_stock) || 0) + '</td>' +
        '<td>' + (Number(liu_item.liu_sales) || 0) + '</td>' +
        '<td><span class="liu_admin_badge ' + (liu_status === 1 ? 'liu_admin_badge_success' : 'liu_admin_badge_muted') + '">' +
          (liu_status === 1 ? '上架' : '下架') + '</span></td>' +
        '<td><div class="liu_admin_actions">' +
          '<button type="button" class="liu_admin_btn liu_admin_btn_sm liu_admin_btn_ghost" data-liu-action="edit" data-liu-id="' + Number(liu_item.liu_id) + '">' +
            '<i class="ri-edit-line"></i>编辑</button>' +
          '<button type="button" class="liu_admin_btn liu_admin_btn_sm liu_admin_btn_danger" data-liu-action="remove" data-liu-id="' + Number(liu_item.liu_id) + '">' +
            '<i class="ri-delete-bin-line"></i>删除</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  function liu_renderPager() {
    liu_adminPager('liuAdminProductPager', {
      page: liu_state.liu_page,
      size: liu_state.liu_size,
      total: liu_state.liu_total,
      onChange: function (liu_page) {
        liu_state.liu_page = liu_page;
        liu_loadList();
      }
    });
  }

  async function liu_loadList() {
    liu_renderLoading();

    try {
      const liu_data = await liu_adminApi(
        '/api/liu_admin/products?kw=' + encodeURIComponent(liu_state.liu_kw) +
        '&page=' + liu_state.liu_page + '&size=' + liu_state.liu_size
      );

      liu_state.liu_total = Number(liu_data && liu_data.liu_total) || 0;
      liu_state.liu_list = Array.isArray(liu_data && liu_data.liu_list) ? liu_data.liu_list : [];

      const liu_pages = Math.max(1, Math.ceil(liu_state.liu_total / liu_state.liu_size));
      if (liu_state.liu_page > liu_pages) {
        liu_state.liu_page = liu_pages;
        return liu_loadList();
      }

      liu_setText(liu_summary, '共 ' + liu_state.liu_total + ' 条商品');
      liu_renderRows();
      liu_renderPager();
    } catch (liu_error) {
      console.error('[liu_admin_product] 商品列表加载失败：', liu_error);
      liu_renderError(liu_error && liu_error.message ? liu_error.message : '商品列表加载失败');
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '商品列表加载失败', 'error');
    }
  }

  function liu_fillCategoryOptions(liu_selected_id) {
    if (!liu_category_select) return;

    let liu_html = '<option value="">请选择分类</option>';
    liu_state.liu_categories.forEach(function (liu_item) {
      const liu_selected = Number(liu_item.liu_id) === Number(liu_selected_id) ? ' selected' : '';
      liu_html += '<option value="' + Number(liu_item.liu_id) + '"' + liu_selected + '>' +
        liu_adminEscape(liu_item.liu_name) + '</option>';
    });

    liu_category_select.innerHTML = liu_html;
  }

  async function liu_loadCategories() {
    try {
      const liu_data = await liu_adminApi('/api/liu_admin/categories?page=1&size=100');
      liu_state.liu_categories = Array.isArray(liu_data && liu_data.liu_list) ? liu_data.liu_list : [];
      liu_fillCategoryOptions(liu_category_select ? liu_category_select.value : '');
    } catch (liu_error) {
      console.error('[liu_admin_product] 分类下拉加载失败：', liu_error);
      liu_adminToast('分类数据加载失败，暂时无法新增或编辑商品', 'error');
    }
  }

  function liu_openModal(liu_item) {
    liu_state.liu_editing_id = liu_item ? Number(liu_item.liu_id) : 0;

    if (liu_field.liu_id) liu_field.liu_id.value = liu_state.liu_editing_id || '';
    if (liu_field.liu_title) liu_field.liu_title.value = liu_item ? (liu_item.liu_title || '') : '';
    if (liu_field.liu_subtitle) liu_field.liu_subtitle.value = liu_item ? (liu_item.liu_subtitle || '') : '';
    if (liu_field.liu_price) liu_field.liu_price.value = liu_item ? liu_adminMoney(liu_item.liu_price) : '';
    if (liu_field.liu_original_price) {
      liu_field.liu_original_price.value = liu_item && liu_item.liu_original_price != null
        ? liu_adminMoney(liu_item.liu_original_price)
        : '';
    }
    if (liu_field.liu_stock) liu_field.liu_stock.value = liu_item ? (Number(liu_item.liu_stock) || 0) : 999;
    if (liu_field.liu_sales) liu_field.liu_sales.value = liu_item ? (Number(liu_item.liu_sales) || 0) : 0;
    if (liu_field.liu_tags) liu_field.liu_tags.value = liu_item ? (liu_item.liu_tags || '') : '';
    if (liu_field.liu_cover) liu_field.liu_cover.value = liu_item ? (liu_item.liu_cover || '') : '';
    if (liu_field.liu_detail) liu_field.liu_detail.value = liu_item ? (liu_item.liu_detail || '') : '';
    if (liu_field.liu_status) liu_field.liu_status.value = liu_item && Number(liu_item.liu_status) === 0 ? '0' : '1';

    liu_fillCategoryOptions(liu_item ? liu_item.liu_category_id : '');

    if (liu_modal_title) liu_modal_title.textContent = liu_item ? '编辑商品' : '新增商品';
    if (liu_modal) liu_modal.hidden = false;
    if (liu_field.liu_title) liu_field.liu_title.focus();
  }

  function liu_closeModal() {
    if (liu_modal) liu_modal.hidden = true;
    liu_state.liu_editing_id = 0;
  }

  function liu_findItem(liu_id) {
    return liu_state.liu_list.filter(function (liu_item) {
      return Number(liu_item.liu_id) === Number(liu_id);
    })[0] || null;
  }

  async function liu_removeProduct(liu_item) {
    const liu_confirmed = window.confirm('确定删除商品「' + (liu_item.liu_title || '') + '」吗？删除后不可恢复。');
    if (!liu_confirmed) return;

    try {
      await liu_adminApi('/api/liu_admin/products/' + Number(liu_item.liu_id), { method: 'DELETE' });
      liu_adminToast('商品删除成功', 'success');
      if (liu_state.liu_list.length === 1 && liu_state.liu_page > 1) {
        liu_state.liu_page -= 1;
      }
      liu_loadList();
    } catch (liu_error) {
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '商品删除失败', 'error');
    }
  }

  async function liu_submitForm(liu_event) {
    liu_event.preventDefault();

    const liu_title = liu_field.liu_title ? liu_field.liu_title.value.trim() : '';
    const liu_category_id = liu_category_select ? Number(liu_category_select.value) : 0;
    const liu_price = liu_field.liu_price ? Number(liu_field.liu_price.value) : NaN;
    const liu_original_price = liu_field.liu_original_price ? liu_field.liu_original_price.value.trim() : '';
    const liu_stock = liu_field.liu_stock ? liu_field.liu_stock.value.trim() : '';
    const liu_sales = liu_field.liu_sales ? liu_field.liu_sales.value.trim() : '';

    if (!liu_title) {
      liu_adminToast('请输入商品标题', 'error');
      if (liu_field.liu_title) liu_field.liu_title.focus();
      return;
    }

    if (!Number.isInteger(liu_category_id) || liu_category_id <= 0) {
      liu_adminToast('请选择所属分类', 'error');
      if (liu_category_select) liu_category_select.focus();
      return;
    }

    if (!Number.isFinite(liu_price) || liu_price < 0) {
      liu_adminToast('请输入合法的商品售价', 'error');
      if (liu_field.liu_price) liu_field.liu_price.focus();
      return;
    }

    const liu_stock_num = liu_stock === '' ? 999 : Number(liu_stock);
    const liu_sales_num = liu_sales === '' ? 0 : Number(liu_sales);

    if (!Number.isInteger(liu_stock_num) || liu_stock_num < 0) {
      liu_adminToast('库存必须为不小于 0 的整数', 'error');
      return;
    }

    if (!Number.isInteger(liu_sales_num) || liu_sales_num < 0) {
      liu_adminToast('销量必须为不小于 0 的整数', 'error');
      return;
    }

    if (liu_original_price !== '' && (!Number.isFinite(Number(liu_original_price)) || Number(liu_original_price) < 0)) {
      liu_adminToast('原价必须为不小于 0 的数字', 'error');
      return;
    }

    const liu_payload = {
      liu_category_id: liu_category_id,
      liu_title: liu_title,
      liu_subtitle: liu_field.liu_subtitle ? liu_field.liu_subtitle.value.trim() : '',
      liu_price: liu_price,
      liu_original_price: liu_original_price === '' ? null : Number(liu_original_price),
      liu_stock: liu_stock_num,
      liu_sales: liu_sales_num,
      liu_tags: liu_field.liu_tags ? liu_field.liu_tags.value.trim() : '',
      liu_cover: liu_field.liu_cover ? liu_field.liu_cover.value.trim() : '',
      liu_detail: liu_field.liu_detail ? liu_field.liu_detail.value.trim() : '',
      liu_status: liu_field.liu_status ? Number(liu_field.liu_status.value) : 1
    };

    const liu_is_edit = liu_state.liu_editing_id > 0;
    const liu_original_html = liu_submit_btn ? liu_submit_btn.innerHTML : '';

    if (liu_submit_btn) {
      liu_submit_btn.disabled = true;
      liu_submit_btn.innerHTML = '<i class="ri-loader-4-line"></i>保存中...';
    }

    try {
      if (liu_is_edit) {
        await liu_adminApi('/api/liu_admin/products/' + liu_state.liu_editing_id, { method: 'PUT', body: liu_payload });
      } else {
        await liu_adminApi('/api/liu_admin/products', { method: 'POST', body: liu_payload });
        liu_state.liu_page = 1;
      }

      liu_adminToast(liu_is_edit ? '商品更新成功' : '商品新增成功', 'success');
      liu_closeModal();
      liu_loadList();
    } catch (liu_error) {
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '商品保存失败', 'error');
    } finally {
      if (liu_submit_btn) {
        liu_submit_btn.disabled = false;
        liu_submit_btn.innerHTML = liu_original_html || '<i class="ri-save-3-line"></i>保存';
      }
    }
  }

  function liu_bindEvents() {
    const liu_add_btn = document.getElementById('liuAdminProductAdd');
    const liu_search_btn = document.getElementById('liuAdminProductSearch');
    const liu_reset_btn = document.getElementById('liuAdminProductReset');

    if (liu_add_btn) {
      liu_add_btn.addEventListener('click', function () {
        liu_openModal(null);
      });
    }

    if (liu_search_btn) {
      liu_search_btn.addEventListener('click', function () {
        liu_state.liu_kw = liu_kw_input ? liu_kw_input.value.trim() : '';
        liu_state.liu_page = 1;
        liu_loadList();
      });
    }

    if (liu_reset_btn) {
      liu_reset_btn.addEventListener('click', function () {
        if (liu_kw_input) liu_kw_input.value = '';
        liu_state.liu_kw = '';
        liu_state.liu_page = 1;
        liu_loadList();
      });
    }

    if (liu_kw_input) {
      liu_kw_input.addEventListener('keydown', function (liu_event) {
        if (liu_event.key === 'Enter') {
          liu_event.preventDefault();
          liu_state.liu_kw = liu_kw_input.value.trim();
          liu_state.liu_page = 1;
          liu_loadList();
        }
      });
    }

    if (liu_tbody) {
      liu_tbody.addEventListener('click', function (liu_event) {
        const liu_btn = liu_event.target.closest('[data-liu-action]');
        if (!liu_btn) return;

        const liu_id = Number(liu_btn.getAttribute('data-liu-id'));
        const liu_action = liu_btn.getAttribute('data-liu-action');
        const liu_item = liu_findItem(liu_id);
        if (!liu_item) return;

        if (liu_action === 'edit') {
          liu_openModal(liu_item);
        } else if (liu_action === 'remove') {
          liu_removeProduct(liu_item);
        }
      });
    }

    if (liu_modal) {
      liu_modal.addEventListener('click', function (liu_event) {
        if (liu_event.target === liu_modal || liu_event.target.closest('[data-liu-close]')) {
          liu_closeModal();
        }
      });
    }

    document.addEventListener('keydown', function (liu_event) {
      if (liu_event.key === 'Escape' && liu_modal && !liu_modal.hidden) {
        liu_closeModal();
      }
    });

    if (liu_form) {
      liu_form.addEventListener('submit', liu_submitForm);
    }
  }

  liu_bindEvents();
  liu_loadCategories();
  liu_loadList();
})();