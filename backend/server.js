/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：服务启动入口，加载 backend/.env 并监听 9325 端口
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const liu_app = require('./app');

const liu_port = Number(process.env.PORT) || 9325;

liu_app.listen(liu_port, () => {
  console.log(`[liu-backend] 服务已启动，端口：${liu_port}`);
  console.log(`[liu-backend] 访问地址：http://localhost:${liu_port}`);
  console.log(`[liu-backend] 健康检查：http://localhost:${liu_port}/api/liu_health`);
  console.log(`[liu-backend] 数据库：${process.env.DB_USER}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
});