/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试模型，使用传入的账号密码连接 MySQL 并返回版本信息
 */
const mysql = require('mysql2/promise');

/**
 * 使用指定账号密码测试 MySQL 连接
 * @param {{ liu_user: string, liu_password: string }} liu_options 连接账号信息
 * @returns {Promise<object>} 连接结果信息
 */
async function liu_testConnection(liu_options) {
  const liu_connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: liu_options.liu_user,
    password: liu_options.liu_password,
    connectTimeout: 5000
  });

  try {
    const [liu_rows] = await liu_connection.query('SELECT VERSION() AS liu_version, USER() AS liu_account');
    return {
      liu_host: process.env.DB_HOST || '127.0.0.1',
      liu_port: Number(process.env.DB_PORT) || 3306,
      liu_user: liu_options.liu_user,
      liu_version: liu_rows[0].liu_version,
      liu_account: liu_rows[0].liu_account
    };
  } finally {
    await liu_connection.end();
  }
}

module.exports = { liu_testConnection };