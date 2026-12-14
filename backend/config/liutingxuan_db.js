/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：MySQL 连接池配置，凭据全部来自 backend/.env，不硬编码
 */
const mysql = require('mysql2/promise');

const liu_pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'liu_fullstack',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  // MySQL 8 默认 caching_sha2_password，本地开发允许获取服务端公钥
  allowPublicKeyRetrieval: true
});

module.exports = liu_pool;