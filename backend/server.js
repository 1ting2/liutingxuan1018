/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：服务启动入口，端口固定为 9325
 */
require('dotenv').config();

const liu_app = require('./app');

const liu_port = Number(process.env.PORT) || 9325;

liu_app.listen(liu_port, () => {
  console.log(`服务已启动：http://localhost:${liu_port}`);
});