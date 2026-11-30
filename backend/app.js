/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 应用装配层（MVC 的入口），负责中间件、静态资源托管与 /api 路由挂载
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

const liu_healthRouter = require('./routes/liutingxuan_health');
const liu_dbRouter = require('./routes/liutingxuan_db');

const liu_app = express();

// 支持所有跨域访问
liu_app.use(cors());
liu_app.use(express.json());
liu_app.use(express.urlencoded({ extended: true }));

// 以 express.static 托管 frontend/ 目录
liu_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 所有接口统一以 /api 为前缀
liu_app.use('/api', liu_healthRouter);
liu_app.use('/api', liu_dbRouter);

// 未匹配到的资源统一返回 404
liu_app.use((liu_req, liu_res) => {
  liu_res.status(404).json({ code: 404, msg: '接口或资源不存在', data: null });
});

// 统一异常处理，保持统一 JSON 响应格式
liu_app.use((liu_err, liu_req, liu_res, liu_next) => {
  console.error('服务器内部错误：', liu_err);
  liu_res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

module.exports = liu_app;