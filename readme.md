<!--
姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# Liu 全栈实践平台

- 学号：24001011018
- 姓名：刘庭轩
- 项目类别：自选

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（无第三方库、无 CDN）
- 后端：Node.js + Express（RESTful + MVC，接口前缀 `/api`，端口 `9325`）
- 数据库：MySQL（凭据配置在 `backend/.env`）

## 目录结构

```text
.
├── frontend/            # 前端静态资源（由后端 express.static 托管）
│   ├── css/
│   ├── js/
│   ├── fonts/
│   ├── images/
│   └── index.html       # 首页
├── backend/             # 后端服务
│   ├── config/          # 数据库连接池等配置
│   ├── routes/          # 路由层
│   ├── controllers/     # 控制器层
│   ├── models/          # 数据模型层
│   ├── app.js           # Express 应用装配
│   ├── server.js        # 启动入口（端口 9325）
│   ├── liutingxuan_interface.md
│   └── .env             # 数据库凭据（不提交到 git）
├── AGENTS.md
├── liutingxuan_prompt.md
└── readme.md
```

## 本地运行

```bash
cd backend
cnpm i          # 或 npm i
npm start       # 启动后访问 http://localhost:9325
```

首次使用前，请在 `backend/.env` 中填写本机 MySQL 的 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`。