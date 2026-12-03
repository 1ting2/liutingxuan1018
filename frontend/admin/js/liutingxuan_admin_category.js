/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03
 * 说明：后台管理 - 分类管理逻辑（列表搜索分页、新增/编辑、删除并处理后端业务错误）
 */
(function () {
  'use strict';

  if (!liu_adminGuard()) return;

  liu_adminLayout('category');

  const liu_state = {
    liu_page: 1,
    liu_size: 10,
    liu_kw: '',
    liu_total: 0,
    liu_list: [],
    liu_editing_id: 0
  };

  const liu_tbody = document.getElementById('liuAdminCategoryTbody');
  const liu_summary = document.getElementById('liuAdminCategorySummary');
  const liu_kw_input = document.getElementById('liuAdminCategoryKw');
  const liu_modal = document.getElementById('liuAdminCategoryModal');
  const liu_modal_title = document.getElementById('liuAdminCategoryModalTitle');
  const liu_form = document.getElementById('liuAdminCategoryForm');
  const liu_submit_btn = document.getElementById('liuAdminCategorySubmit');
  const liu_name_input = document.getElementById('liuAdminCategoryName');
  const liu_icon_input = document.getElementById('liuAdminCategoryIcon');
  const liu_sort_input = document.getElementById('liuAdminCategorySort');
  const liu_icon_preview = document.getElementById('liuAdminCategoryIconPreview');
  const liu_icon_text = document.getElementById('liuAdminCategoryIconText');

  function liu_iconClass(liu_value) {
    const liu_class = String(liu_value == null ? '' : liu_value).replace(/[^A-Za-z0-9\-_ ]/g, '').trim();
    return liu_class || 'ri-apps-2-line';
  }

  function liu_updateIconPreview() {
    const liu_class = liu_iconClass(liu_icon_input ? liu_icon_input.value : '');
    if (liu_icon_preview) liu_icon_preview.className = liu_class;
    if (liu_icon_text) liu_icon_text.textContent = liu_class;
  }

  function liu_renderLoading() {
    liu_tbody.innerHTML = '<tr><td class="liu_admin_table_empty" colspan="6"><i class="ri-loader-4-line"></i>正在加载分类数据...</td></tr>';
  }

  function liu_renderRows() {
    if (!liu_state.liu_list.length) {
      liu_tbody.innerHTML = '<tr><td class="liu_admin_table_empty" colspan="6"><i class="ri-inbox-line"></i>暂无分类数据</td></tr>';
      return;
    }

    liu_tbody.innerHTML = liu_state.liu_list.map(function (liu_item) {
      const liu_icon = liu_iconClass(liu_item.liu_icon);

      return '<tr>' +
        '<td class="liu_admin_muted">#' + Number(liu_item.liu_id) + '</td>' +
        '<td><strong>' + liu_adminEscape(liu_item.liu_name) + '</strong></td>' +
        '<td><span class="liu_admin_icon_preview"><i class="' + liu_adminEscape(liu_icon) + '"></i><span>' + liu_adminEscape(liu_icon) + '</span></span></td>' +
        '<td>' + (Number(liu_item.liu_sort) || 0) + '</td>' +
        '<td class="liu_admin_muted">' + liu_adminEscape(liu_adminDate(liu_item.liu_created_at)) + '</td>' +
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
    liu_adminPager('liuAdminCategoryPager', {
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
        '/api/liu_admin/categories?kw=' + encodeURIComponent(liu_state.liu_kw) +
        '&page=' + liu_state.liu_page + '&size=' + liu_state.liu_size
      );

      liu_state.liu_total = Number(liu_data && liu_data.liu_total) || 0;
      liu_state.liu_list = Array.isArray(liu_data && liu_data.liu_list) ? liu_data.liu_list : [];

      const liu_pages = Math.max(1, Math.ceil(liu_state.liu_total / liu_state.liu_size));
      if (liu_state.liu_page > liu_pages) {
        liu_state.liu_page = liu_pages;
        return liu_loadList();
      }

      if (liu_summary) liu_summary.textContent = '共 ' + liu_state.liu_total + ' 条分类';
      liu_renderRows();
      liu_renderPager();
    } catch (liu_error) {
      console.error('[liu_admin_category] 分类列表加载失败：', liu_error);
      liu_tbody.innerHTML = '<tr><td class="liu_admin_table_empty" colspan="6"><i class="ri-error-warning-line"></i>' +
        liu_adminEscape(liu_error && liu_error.message ? liu_error.message : '分类列表加载失败') + '</td></tr>';
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '分类列表加载失败', 'error');
    }
  }

  function liu_openModal(liu_item) {
    liu_state.liu_editing_id = liu_item ? Number(liu_item.liu_id) : 0;

    if (liu_name_input) liu_name_input.value = liu_item ? (liu_item.liu_name || '') : '';
    if (liu_icon_input) liu_icon_input.value = liu_item ? (liu_item.liu_icon || '') : '';
    if (liu_sort_input) liu_sort_input.value = liu_item ? (Number(liu_item.liu_sort) || 0) : 0;

    liu_updateIconPreview();
    if (liu_modal_title) liu_modal_title.textContent = liu_item ? '编辑分类' : '新增分类';
    if (liu_modal) liu_modal.hidden = false;
    if (liu_name_input) liu_name_input.focus();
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

  async function liu_removeCategory(liu_item) {
    const liu_confirmed = window.confirm('确定删除分类「' + (liu_item.liu_name || '') + '」吗？');
    if (!liu_confirmed) return;

    try {
      await liu_adminApi('/api/liu_admin/categories/' + Number(liu_item.liu_id), { method: 'DELETE' });
      liu_adminToast('分类删除成功', 'success');
      if (liu_state.liu_list.length === 1 && liu_state.liu_page > 1) {
        liu_state.liu_page -= 1;
      }
      liu_loadList();
    } catch (liu_error) {
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '分类删除失败', 'error');
    }
  }

  async function liu_submitForm(liu_event) {
    liu_event.preventDefault();

    const liu_name = liu_name_input ? liu_name_input.value.trim() : '';
    if (!liu_name) {
      liu_adminToast('请输入分类名称', 'error');
      if (liu_name_input) liu_name_input.focus();
      return;
    }

    const liu_sort_raw = liu_sort_input ? liu_sort_input.value.trim() : '';
    const liu_sort = liu_sort_raw === '' ? 0 : Number(liu_sort_raw);
    if (!Number.isInteger(liu_sort)) {
      liu_adminToast('排序必须为整数', 'error');
      if (liu_sort_input) liu_sort_input.focus();
      return;
    }

    const liu_payload = {
      liu_name: liu_name,
      liu_icon: liu_icon_input ? liu_icon_input.value.trim() : '',
      liu_sort: liu_sort
    };

    const liu_is_edit = liu_state.liu_editing_id > 0;
    const liu_original_html = liu_submit_btn ? liu_submit_btn.innerHTML : '';

    if (liu_submit_btn) {
      liu_submit_btn.disabled = true;
      liu_submit_btn.innerHTML = '<i class="ri-loader-4-line"></i>保存中...';
    }

    try {
      if (liu_is_edit) {
        await liu_adminApi('/api/liu_admin/categories/' + liu_state.liu_editing_id, { method: 'PUT', body: liu_payload });
      } else {
        await liu_adminApi('/api/liu_admin/categories', { method: 'POST', body: liu_payload });
        liu_state.liu_page = 1;
      }

      liu_adminToast(liu_is_edit ? '分类更新成功' : '分类新增成功', 'success');
      liu_closeModal();
      liu_loadList();
    } catch (liu_error) {
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '分类保存失败', 'error');
    } finally {
      if (liu_submit_btn) {
        liu_submit_btn.disabled = false;
        liu_submit_btn.innerHTML = liu_original_html || '<i class="ri-save-3-line"></i>保存';
      }
    }
  }

  function liu_bindEvents() {
    const liu_add_btn = document.getElementById('liuAdminCategoryAdd');
    const liu_search_btn = document.getElementById('liuAdminCategorySearch');
    const liu_reset_btn = document.getElementById('liuAdminCategoryReset');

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

    if (liu_icon_input) {
      liu_icon_input.addEventListener('input', liu_updateIconPreview);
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
          liu_removeCategory(liu_item);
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
  liu_loadList();
})();