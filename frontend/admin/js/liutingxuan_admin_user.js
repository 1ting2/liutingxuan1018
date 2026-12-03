/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03
 * 说明：后台管理 - 用户管理逻辑（手机号/昵称搜索分页、新增、昵称与管理员权限编辑、删除确认）
 */
(function () {
  'use strict';

  if (!liu_adminGuard()) return;

  liu_adminLayout('user');

  const liu_me = liu_adminUser() || {};
  const liu_me_id = Number(liu_me.liu_id) || 0;

  const liu_state = {
    liu_page: 1,
    liu_size: 10,
    liu_kw: '',
    liu_total: 0,
    liu_list: [],
    liu_editing_id: 0
  };

  const liu_tbody = document.getElementById('liuAdminUserTbody');
  const liu_summary = document.getElementById('liuAdminUserSummary');
  const liu_kw_input = document.getElementById('liuAdminUserKw');
  const liu_modal = document.getElementById('liuAdminUserModal');
  const liu_modal_title = document.getElementById('liuAdminUserModalTitle');
  const liu_form = document.getElementById('liuAdminUserForm');
  const liu_submit_btn = document.getElementById('liuAdminUserSubmit');
  const liu_nickname_input = document.getElementById('liuAdminUserNickname');
  const liu_admin_checkbox = document.getElementById('liuAdminUserIsAdmin');
  const liu_admin_hint = document.getElementById('liuAdminUserAdminHint');

  const liu_new_modal = document.getElementById('liuAdminUserNewModal');
  const liu_new_form = document.getElementById('liuAdminUserNewForm');
  const liu_new_submit_btn = document.getElementById('liuAdminUserNewSubmit');
  const liu_new_phone_input = document.getElementById('liuAdminUserNewPhone');
  const liu_new_nickname_input = document.getElementById('liuAdminUserNewNickname');
  const liu_new_password_input = document.getElementById('liuAdminUserNewPassword');
  const liu_new_admin_checkbox = document.getElementById('liuAdminUserNewIsAdmin');

  function liu_renderLoading() {
    liu_tbody.innerHTML = '<tr><td class="liu_admin_table_empty" colspan="6"><i class="ri-loader-4-line"></i>正在加载用户数据...</td></tr>';
  }

  function liu_renderRows() {
    if (!liu_state.liu_list.length) {
      liu_tbody.innerHTML = '<tr><td class="liu_admin_table_empty" colspan="6"><i class="ri-inbox-line"></i>暂无用户数据</td></tr>';
      return;
    }

    liu_tbody.innerHTML = liu_state.liu_list.map(function (liu_item) {
      const liu_is_admin = Number(liu_item.liu_is_admin) === 1;
      const liu_nickname = liu_item.liu_nickname || '未设置昵称';
      const liu_initial = liu_adminEscape(String(liu_nickname).slice(0, 1));
      const liu_self_tip = Number(liu_item.liu_id) === liu_me_id ? ' <span class="liu_admin_tag">当前登录</span>' : '';

      return '<tr>' +
        '<td class="liu_admin_muted">#' + Number(liu_item.liu_id) + '</td>' +
        '<td><div class="liu_admin_user_cell">' +
          '<span class="liu_admin_user_avatar">' + liu_initial + '</span>' +
          '<strong>' + liu_adminEscape(liu_nickname) + liu_self_tip + '</strong>' +
        '</div></td>' +
        '<td class="liu_admin_nowrap">' + liu_adminEscape(liu_item.liu_phone || '-') + '</td>' +
        '<td><span class="liu_admin_badge ' + (liu_is_admin ? 'liu_admin_badge_main' : 'liu_admin_badge_muted') + '">' +
          (liu_is_admin ? '管理员' : '普通用户') + '</span></td>' +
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
    liu_adminPager('liuAdminUserPager', {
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
        '/api/liu_admin/users?kw=' + encodeURIComponent(liu_state.liu_kw) +
        '&page=' + liu_state.liu_page + '&size=' + liu_state.liu_size
      );

      liu_state.liu_total = Number(liu_data && liu_data.liu_total) || 0;
      liu_state.liu_list = Array.isArray(liu_data && liu_data.liu_list) ? liu_data.liu_list : [];

      const liu_pages = Math.max(1, Math.ceil(liu_state.liu_total / liu_state.liu_size));
      if (liu_state.liu_page > liu_pages) {
        liu_state.liu_page = liu_pages;
        return liu_loadList();
      }

      if (liu_summary) liu_summary.textContent = '共 ' + liu_state.liu_total + ' 位用户';
      liu_renderRows();
      liu_renderPager();
    } catch (liu_error) {
      console.error('[liu_admin_user] 用户列表加载失败：', liu_error);
      liu_tbody.innerHTML = '<tr><td class="liu_admin_table_empty" colspan="6"><i class="ri-error-warning-line"></i>' +
        liu_adminEscape(liu_error && liu_error.message ? liu_error.message : '用户列表加载失败') + '</td></tr>';
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '用户列表加载失败', 'error');
    }
  }

  function liu_openModal(liu_item) {
    const liu_is_self = Number(liu_item.liu_id) === liu_me_id;
    liu_state.liu_editing_id = Number(liu_item.liu_id);

    if (liu_nickname_input) liu_nickname_input.value = liu_item.liu_nickname || '';
    if (liu_admin_checkbox) {
      liu_admin_checkbox.checked = Number(liu_item.liu_is_admin) === 1;
      liu_admin_checkbox.disabled = liu_is_self;
    }
    if (liu_admin_hint) {
      liu_admin_hint.textContent = liu_is_self
        ? '当前登录管理员不能取消自身管理权限'
        : '开启后该用户可登录后台管理系统';
    }

    if (liu_modal_title) liu_modal_title.textContent = '编辑用户 #' + Number(liu_item.liu_id);
    if (liu_modal) liu_modal.hidden = false;
    if (liu_nickname_input) liu_nickname_input.focus();
  }

  function liu_closeModal() {
    if (liu_modal) liu_modal.hidden = true;
    liu_state.liu_editing_id = 0;
  }

  function liu_openCreateModal() {
    if (liu_new_form) liu_new_form.reset();
    if (liu_new_admin_checkbox) liu_new_admin_checkbox.checked = false;
    if (liu_new_modal) liu_new_modal.hidden = false;
    if (liu_new_phone_input) liu_new_phone_input.focus();
  }

  function liu_closeCreateModal() {
    if (liu_new_modal) liu_new_modal.hidden = true;
  }

  async function liu_submitCreateForm(liu_event) {
    liu_event.preventDefault();

    const liu_phone = liu_new_phone_input ? liu_new_phone_input.value.trim() : '';
    const liu_nickname = liu_new_nickname_input ? liu_new_nickname_input.value.trim() : '';
    const liu_password = liu_new_password_input ? liu_new_password_input.value : '';

    if (!/^1[3-9]\d{9}$/.test(liu_phone)) {
      liu_adminToast('请输入正确的 11 位手机号', 'error');
      if (liu_new_phone_input) liu_new_phone_input.focus();
      return;
    }
    if (!liu_nickname) {
      liu_adminToast('请输入用户昵称', 'error');
      if (liu_new_nickname_input) liu_new_nickname_input.focus();
      return;
    }
    if (liu_password && (liu_password.length < 6 || liu_password.length > 20)) {
      liu_adminToast('密码长度需为 6-20 位', 'error');
      if (liu_new_password_input) liu_new_password_input.focus();
      return;
    }

    const liu_payload = {
      liu_phone: liu_phone,
      liu_nickname: liu_nickname,
      liu_is_admin: liu_new_admin_checkbox && liu_new_admin_checkbox.checked ? 1 : 0
    };
    if (liu_password) liu_payload.liu_password = liu_password;

    const liu_original_html = liu_new_submit_btn ? liu_new_submit_btn.innerHTML : '';

    if (liu_new_submit_btn) {
      liu_new_submit_btn.disabled = true;
      liu_new_submit_btn.innerHTML = '<i class="ri-loader-4-line"></i>保存中...';
    }

    try {
      await liu_adminApi('/api/liu_admin/users', { method: 'POST', body: liu_payload });
      liu_adminToast('用户新增成功', 'success');
      liu_closeCreateModal();
      liu_state.liu_page = 1;
      liu_loadList();
    } catch (liu_error) {
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '用户新增失败', 'error');
    } finally {
      if (liu_new_submit_btn) {
        liu_new_submit_btn.disabled = false;
        liu_new_submit_btn.innerHTML = liu_original_html || '<i class="ri-save-3-line"></i>保存';
      }
    }
  }

  function liu_findItem(liu_id) {
    return liu_state.liu_list.filter(function (liu_item) {
      return Number(liu_item.liu_id) === Number(liu_id);
    })[0] || null;
  }

  async function liu_removeUser(liu_item) {
    if (Number(liu_item.liu_id) === liu_me_id) {
      liu_adminToast('不能删除当前登录用户', 'error');
      return;
    }

    const liu_confirmed = window.confirm('确定删除用户「' + (liu_item.liu_nickname || liu_item.liu_phone || '') + '」吗？删除后不可恢复。');
    if (!liu_confirmed) return;

    try {
      await liu_adminApi('/api/liu_admin/users/' + Number(liu_item.liu_id), { method: 'DELETE' });
      liu_adminToast('用户删除成功', 'success');
      if (liu_state.liu_list.length === 1 && liu_state.liu_page > 1) {
        liu_state.liu_page -= 1;
      }
      liu_loadList();
    } catch (liu_error) {
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '用户删除失败', 'error');
    }
  }

  async function liu_submitForm(liu_event) {
    liu_event.preventDefault();

    const liu_nickname = liu_nickname_input ? liu_nickname_input.value.trim() : '';
    if (!liu_nickname) {
      liu_adminToast('请输入用户昵称', 'error');
      if (liu_nickname_input) liu_nickname_input.focus();
      return;
    }

    const liu_is_admin = liu_admin_checkbox && liu_admin_checkbox.checked ? 1 : 0;
    const liu_editing_id = liu_state.liu_editing_id;
    const liu_original_html = liu_submit_btn ? liu_submit_btn.innerHTML : '';

    if (liu_submit_btn) {
      liu_submit_btn.disabled = true;
      liu_submit_btn.innerHTML = '<i class="ri-loader-4-line"></i>保存中...';
    }

    try {
      await liu_adminApi('/api/liu_admin/users/' + liu_editing_id, {
        method: 'PUT',
        body: { liu_nickname: liu_nickname, liu_is_admin: liu_is_admin }
      });

      if (liu_editing_id === liu_me_id) {
        const liu_current = liu_adminUser() || {};
        liu_current.liu_nickname = liu_nickname;
        liu_adminSetUser(liu_current);
        liu_adminLayout('user');
      }

      liu_adminToast('用户更新成功', 'success');
      liu_closeModal();
      liu_loadList();
    } catch (liu_error) {
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '用户更新失败', 'error');
    } finally {
      if (liu_submit_btn) {
        liu_submit_btn.disabled = false;
        liu_submit_btn.innerHTML = liu_original_html || '<i class="ri-save-3-line"></i>保存';
      }
    }
  }

  function liu_bindEvents() {
    const liu_add_btn = document.getElementById('liuAdminUserAdd');
    const liu_search_btn = document.getElementById('liuAdminUserSearch');
    const liu_reset_btn = document.getElementById('liuAdminUserReset');

    if (liu_add_btn) {
      liu_add_btn.addEventListener('click', liu_openCreateModal);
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
          liu_removeUser(liu_item);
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

    if (liu_new_modal) {
      liu_new_modal.addEventListener('click', function (liu_event) {
        if (liu_event.target === liu_new_modal || liu_event.target.closest('[data-liu-new-close]')) {
          liu_closeCreateModal();
        }
      });
    }

    document.addEventListener('keydown', function (liu_event) {
      if (liu_event.key !== 'Escape') return;
      if (liu_new_modal && !liu_new_modal.hidden) {
        liu_closeCreateModal();
        return;
      }
      if (liu_modal && !liu_modal.hidden) {
        liu_closeModal();
      }
    });

    if (liu_form) {
      liu_form.addEventListener('submit', liu_submitForm);
    }

    if (liu_new_form) {
      liu_new_form.addEventListener('submit', liu_submitCreateForm);
    }
  }

  liu_bindEvents();
  liu_loadList();
})();