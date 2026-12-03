/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03
 * 说明：后台管理 - 管理员登录逻辑（校验管理员身份、写入登录态并跳转仪表盘）
 */
(function () {
  'use strict';

  const liu_form = document.getElementById('liuAdminLoginForm');
  const liu_phone_input = document.getElementById('liuAdminPhone');
  const liu_password_input = document.getElementById('liuAdminPassword');
  const liu_submit_btn = document.getElementById('liuAdminLoginSubmit');

  if (!liu_form) return;

  // 已登录且为管理员时直接进入仪表盘
  if (liu_adminToken() && liu_adminIsAdmin(liu_adminUser())) {
    window.location.replace('dashboard.html');
    return;
  }

  function liu_setLoading(liu_loading) {
    if (!liu_submit_btn) return;
    liu_submit_btn.disabled = liu_loading;
    liu_submit_btn.innerHTML = liu_loading
      ? '<i class="ri-loader-4-line"></i><span>登录中...</span>'
      : '<i class="ri-login-box-line"></i><span>登 录</span>';
  }

  liu_form.addEventListener('submit', async function (liu_event) {
    liu_event.preventDefault();

    const liu_phone = String(liu_phone_input ? liu_phone_input.value : '').trim();
    const liu_password = String(liu_password_input ? liu_password_input.value : '');

    if (!/^1[3-9]\d{9}$/.test(liu_phone)) {
      liu_adminToast('请输入正确的手机号', 'error');
      if (liu_phone_input) liu_phone_input.focus();
      return;
    }

    if (!liu_password) {
      liu_adminToast('请输入登录密码', 'error');
      if (liu_password_input) liu_password_input.focus();
      return;
    }

    liu_setLoading(true);

    try {
      const liu_data = await liu_adminApi('/api/liu_auth/login', {
        method: 'POST',
        body: { liu_phone: liu_phone, liu_password: liu_password }
      });

      const liu_user = liu_data && liu_data.liu_user ? liu_data.liu_user : null;
      const liu_token = liu_data && liu_data.liu_token ? liu_data.liu_token : '';

      if (!liu_token || !liu_user || Number(liu_user.liu_is_admin) !== 1) {
        liu_adminClearToken();
        liu_adminSetUser(null);
        liu_adminToast('非管理员账号', 'error');
        liu_setLoading(false);
        return;
      }

      liu_adminSetToken(liu_token);
      liu_adminSetUser(liu_user);
      liu_adminToast('登录成功，正在进入后台', 'success');
      window.setTimeout(function () {
        window.location.href = 'dashboard.html';
      }, 400);
    } catch (liu_error) {
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '登录失败', 'error');
      liu_setLoading(false);
    }
  });
})();