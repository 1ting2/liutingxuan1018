/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接页交互，调用 /api/liu_db/connect 并展示成功或错误提示
 */
(function () {
  const liu_form = document.getElementById('liu_db_form');
  if (!liu_form) return;

  const liu_userInput = document.getElementById('liu_db_user');
  const liu_passwordInput = document.getElementById('liu_db_password');
  const liu_submitBtn = document.getElementById('liu_db_submit');
  const liu_message = document.getElementById('liu_db_message');
  const liu_result = document.getElementById('liu_db_result');
  const liu_host = document.getElementById('liu_db_host');
  const liu_port = document.getElementById('liu_db_port');
  const liu_version = document.getElementById('liu_db_version');
  const liu_account = document.getElementById('liu_db_account');

  function liu_showMessage(liu_text, liu_type) {
    liu_message.textContent = liu_text;
    liu_message.className = 'liu_db_message';
    if (liu_type) {
      liu_message.classList.add('liu_db_message_' + liu_type);
    }
  }

  function liu_setLoading(liu_loading) {
    liu_submitBtn.disabled = liu_loading;
    liu_submitBtn.textContent = liu_loading ? '连接中…' : '连接数据库';
  }

  function liu_showResult(liu_data) {
    liu_host.textContent = liu_data.liu_host;
    liu_port.textContent = liu_data.liu_port;
    liu_version.textContent = liu_data.liu_version;
    liu_account.textContent = liu_data.liu_account;
    liu_result.hidden = false;
  }

  function liu_hideResult() {
    liu_result.hidden = true;
  }

  liu_form.addEventListener('submit', async (liu_event) => {
    liu_event.preventDefault();

    const liu_user = liu_userInput.value.trim();
    const liu_password = liu_passwordInput.value;

    if (!liu_user) {
      liu_showMessage('请输入用户名', 'error');
      return;
    }

    liu_hideResult();
    liu_setLoading(true);
    liu_showMessage('正在连接数据库…', null);

    try {
      const liu_response = await fetch('/api/liu_db/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ liu_user: liu_user, liu_password: liu_password })
      });
      const liu_resultData = await liu_response.json();
      console.log('数据库连接接口返回：', liu_resultData);

      if (liu_resultData.code === 0) {
        liu_showMessage(liu_resultData.msg, 'success');
        liu_showResult(liu_resultData.data);
      } else {
        liu_showMessage(liu_resultData.msg, 'error');
      }
    } catch (liu_error) {
      console.error('数据库连接请求失败：', liu_error);
      liu_showMessage('请求失败：' + liu_error.message, 'error');
    } finally {
      liu_setLoading(false);
    }
  });
})();