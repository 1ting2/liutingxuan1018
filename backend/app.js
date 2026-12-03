/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 应用装配（中间件、静态资源、路由、404 与全局错误处理）
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

const liu_app = express();

// 基础中间件
liu_app.use(cors());
liu_app.use(express.json());

// 前端静态资源（frontend/index.html）
liu_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 已实现接口
liu_app.use('/api', require('./routes/liutingxuan_health'));
liu_app.use('/api', require('./routes/liutingxuan_category'));
liu_app.use('/api', require('./routes/liutingxuan_product'));
liu_app.use('/api', require('./routes/liutingxuan_db'));
liu_app.use('/api', require('./routes/liutingxuan_auth'));
liu_app.use('/api', require('./routes/liutingxuan_favorite'));
liu_app.use('/api', require('./routes/liutingxuan_admin'));
liu_app.use('/api', require('./routes/liutingxuan_ai'));
liu_app.use('/api', require('./routes/liutingxuan_recommend'));

// /api 未匹配路由统一返回 JSON
liu_app.use('/api', (liu_req, liu_res) => {
  liu_res.status(404).json({
    code: 404,
    msg: '接口不存在',
    data: null
  });
});

// 其他未匹配路由
liu_app.use((liu_req, liu_res) => {
  liu_res.status(404).send('404 Not Found');
});

// 全局错误处理
liu_app.use((liu_err, liu_req, liu_res, liu_next) => {
  console.error('[liu_app] 全局错误：', liu_err);
  liu_res.status(500).json({
    code: 1,
    msg: '服务器内部错误',
    data: null
  });
});

module.exports = liu_app;