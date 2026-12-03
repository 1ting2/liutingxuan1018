/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录 / 注册页交互（表单校验、接口调用、登录态保存、跳转）
 * 约束：复用 liutingxuan_common.js 的 liu_api / liu_setToken / liu_setUser / liu_qs / liu_toast
 */
(function (liu_window, liu_document) {
  'use strict';

  const LIU_PHONE_REG = /^1[3-9]\d{9}$/;
  const LIU_PASSWORD_MIN = 6;
  const LIU_PASSWORD_MAX = 20;
  const LIU_NICKNAME_MAX = 16;

  function liu_show_error(liu_element, liu_message) {
    if (!liu_element) return;
    liu_element.textContent = liu_message || '';
  }

  function liu_show_alert(liu_element, liu_message) {
    if (!liu_element) return;
    liu_element.textContent = liu_message || '';
    liu_element.hidden = !liu_message;
  }

  function liu_set_busy(liu_button, liu_busy, liu_busy_text) {
    if (!liu_button) return;
    if (!liu_button.dataset.liu_label) {
      liu_button.dataset.liu_label = liu_button.textContent;
    }
    liu_button.disabled = liu_busy;
    liu_button.textContent = liu_busy ? liu_busy_text : liu_button.dataset.liu_label;
  }

  function liu_validate_phone(liu_value) {
    if (!liu_value) return '请输入手机号';
    if (!LIU_PHONE_REG.test(liu_value)) return '手机号格式不正确（1 开头的 11 位数字）';
    return '';
  }

  function liu_validate_password(liu_value) {
    if (!liu_value) return '请输入密码';
    if (liu_value.length < LIU_PASSWORD_MIN || liu_value.length > LIU_PASSWORD_MAX) {
      return '密码长度需为 ' + LIU_PASSWORD_MIN + '-' + LIU_PASSWORD_MAX + ' 位';
    }
    return '';
  }

  function liu_validate_nickname(liu_value) {
    if (!liu_value) return '请输入昵称';
    if (liu_value.length > LIU_NICKNAME_MAX) return '昵称长度需为 1-' + LIU_NICKNAME_MAX + ' 位';
    return '';
  }

  /**
   * 只允许同目录下的 html 页面作为回跳地址，避免被利用为任意跳转
   * @param {string} liu_fallback 兜底地址
   */
  function liu_safe_redirect(liu_fallback) {
    const liu_raw = liu_qs('liu_redirect');
    if (/^[A-Za-z0-9_-]+\.html(\?[^#\s]*)?$/.test(liu_raw)) return liu_raw;
    return liu_fallback;
  }

  function liu_save_login(liu_data) {
    if (!liu_data || !liu_data.liu_token) {
      throw new Error('接口未返回登录凭证');
    }
    liu_setToken(liu_data.liu_token);
    liu_setUser(liu_data.liu_user || null);
  }

  function liu_bind_eye_toggles() {
    const liu_buttons = liu_document.querySelectorAll('[data-liu_eye]');

    Array.prototype.forEach.call(liu_buttons, function (liu_button) {
      liu_button.addEventListener('click', function () {
        const liu_input = liu_document.getElementById(liu_button.getAttribute('data-liu_eye'));
        if (!liu_input) return;

        const liu_show = liu_input.type === 'password';
        liu_input.type = liu_show ? 'text' : 'password';
        liu_button.innerHTML = '<i class="' + (liu_show ? 'ri-eye-line' : 'ri-eye-off-line') + '"></i>';
        liu_button.setAttribute('aria-label', liu_show ? '隐藏密码' : '显示密码');
      });
    });
  }

  function liu_bind_clear_on_input(liu_input, liu_error, liu_alert) {
    if (!liu_input) return;
    liu_input.addEventListener('input', function () {
      liu_show_error(liu_error, '');
      liu_show_alert(liu_alert, '');
    });
  }

  function liu_init_login() {
    const liu_form = liu_document.getElementById('liu_login_form');
    if (!liu_form) return;

    const liu_phone_input = liu_document.getElementById('liu_login_phone');
    const liu_password_input = liu_document.getElementById('liu_login_password');
    const liu_phone_error = liu_document.getElementById('liu_login_phone_error');
    const liu_password_error = liu_document.getElementById('liu_login_password_error');
    const liu_alert = liu_document.getElementById('liu_login_alert');
    const liu_submit = liu_document.getElementById('liu_login_submit');

    liu_bind_clear_on_input(liu_phone_input, liu_phone_error, liu_alert);
    liu_bind_clear_on_input(liu_password_input, liu_password_error, liu_alert);

    liu_form.addEventListener('submit', async function (liu_event) {
      liu_event.preventDefault();

      const liu_phone = liu_phone_input.value.trim();
      const liu_password = liu_password_input.value;
      const liu_phone_msg = liu_validate_phone(liu_phone);
      const liu_password_msg = liu_validate_password(liu_password);

      liu_show_error(liu_phone_error, liu_phone_msg);
      liu_show_error(liu_password_error, liu_password_msg);
      liu_show_alert(liu_alert, '');

      if (liu_phone_msg) {
        liu_phone_input.focus();
        return;
      }
      if (liu_password_msg) {
        liu_password_input.focus();
        return;
      }

      liu_set_busy(liu_submit, true, '登录中…');

      try {
        const liu_data = await liu_api('/api/liu_auth/login', {
          method: 'POST',
          body: { liu_phone: liu_phone, liu_password: liu_password }
        });

        console.log('[liu_login] 登录响应：', liu_data);
        liu_save_login(liu_data);
        liu_toast('登录成功', 'success');

        const liu_target = liu_safe_redirect('profile.html');
        liu_window.setTimeout(function () {
          liu_window.location.href = liu_target;
        }, 320);
      } catch (liu_error) {
        console.error('[liu_login] 登录失败：', liu_error);
        liu_show_alert(liu_alert, liu_error.message || '登录失败，请稍后重试');
        liu_toast(liu_error.message || '登录失败', 'error');
        liu_set_busy(liu_submit, false);
      }
    });
  }

  function liu_init_register() {
    const liu_form = liu_document.getElementById('liu_register_form');
    if (!liu_form) return;

    const liu_phone_input = liu_document.getElementById('liu_register_phone');
    const liu_nickname_input = liu_document.getElementById('liu_register_nickname');
    const liu_password_input = liu_document.getElementById('liu_register_password');
    const liu_confirm_input = liu_document.getElementById('liu_register_confirm');
    const liu_phone_error = liu_document.getElementById('liu_register_phone_error');
    const liu_nickname_error = liu_document.getElementById('liu_register_nickname_error');
    const liu_password_error = liu_document.getElementById('liu_register_password_error');
    const liu_confirm_error = liu_document.getElementById('liu_register_confirm_error');
    const liu_alert = liu_document.getElementById('liu_register_alert');
    const liu_submit = liu_document.getElementById('liu_register_submit');

    liu_bind_clear_on_input(liu_phone_input, liu_phone_error, liu_alert);
    liu_bind_clear_on_input(liu_nickname_input, liu_nickname_error, liu_alert);
    liu_bind_clear_on_input(liu_password_input, liu_password_error, liu_alert);
    liu_bind_clear_on_input(liu_confirm_input, liu_confirm_error, liu_alert);

    liu_form.addEventListener('submit', async function (liu_event) {
      liu_event.preventDefault();

      const liu_phone = liu_phone_input.value.trim();
      const liu_nickname = liu_nickname_input.value.trim();
      const liu_password = liu_password_input.value;
      const liu_confirm = liu_confirm_input.value;

      const liu_phone_msg = liu_validate_phone(liu_phone);
      const liu_nickname_msg = liu_validate_nickname(liu_nickname);
      const liu_password_msg = liu_validate_password(liu_password);
      let liu_confirm_msg = '';

      if (!liu_confirm) {
        liu_confirm_msg = '请再次输入密码';
      } else if (liu_confirm !== liu_password) {
        liu_confirm_msg = '两次输入的密码不一致';
      }

      liu_show_error(liu_phone_error, liu_phone_msg);
      liu_show_error(liu_nickname_error, liu_nickname_msg);
      liu_show_error(liu_password_error, liu_password_msg);
      liu_show_error(liu_confirm_error, liu_confirm_msg);
      liu_show_alert(liu_alert, '');

      if (liu_phone_msg) {
        liu_phone_input.focus();
        return;
      }
      if (liu_nickname_msg) {
        liu_nickname_input.focus();
        return;
      }
      if (liu_password_msg) {
        liu_password_input.focus();
        return;
      }
      if (liu_confirm_msg) {
        liu_confirm_input.focus();
        return;
      }

      liu_set_busy(liu_submit, true, '注册中…');

      try {
        const liu_data = await liu_api('/api/liu_auth/register', {
          method: 'POST',
          body: {
            liu_phone: liu_phone,
            liu_password: liu_password,
            liu_nickname: liu_nickname
          }
        });

        console.log('[liu_register] 注册响应：', liu_data);
        liu_save_login(liu_data);
        liu_toast('注册成功，已自动登录', 'success');

        liu_window.setTimeout(function () {
          liu_window.location.href = 'profile.html';
        }, 320);
      } catch (liu_error) {
        console.error('[liu_register] 注册失败：', liu_error);
        liu_show_alert(liu_alert, liu_error.message || '注册失败，请稍后重试');
        liu_toast(liu_error.message || '注册失败', 'error');
        liu_set_busy(liu_submit, false);
      }
    });
  }

  liu_bind_eye_toggles();
  liu_init_login();
  liu_init_register();
})(window, document);