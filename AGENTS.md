# AGENTS.md — 项目规则（淘宝移动端模仿）

> 姓名：刘庭轩 | 学号：24001011018 | 项目：淘宝网站的模仿与制作（移动端）
> 本文件为项目开发规则，所有新增代码必须遵守。

## 1. 命名约定

- 所有类名、变量名、函数名、表名、字段名统一以 `liu_` 开头，例如 `liu_product`、`liu_renderCard`、`liu_goods_card`。
- 文件名统一使用 `liutingxuan_` 前缀 + 业务名，全部英文小写与下划线，禁止中文文件名。
- 接口统一以 `/api/` 为前缀，采用接近 RESTful 的路径。
- 常量大写并以 `LIU_` 开头（如 `LIU_API_BASE`）。

## 2. 目录结构

```
frontend/            前台页面（index/list/detail/search/cart/login/register/profile/ai-assistant）
frontend/admin/      后台管理页面（登录、仪表盘、商品/分类/用户管理）
frontend/css/        全局样式 liutingxuan.css 与各模块样式
frontend/js/         公共脚本 liutingxuan_common.js、ECharts 本地文件与页面脚本
frontend/images/     本地商品图片（product-01.jpg ~ product-12.jpg）
frontend/fonts/      本地 iconfont 图标字体 remixicon
backend/             Express 后端（config/routes/controllers/models/services/middleware/utils）
backend/sql/         建表与测试数据 SQL
.trae/specs/         规格文档（spec/tasks/checklist）
```

## 3. 技术规范

- 前端只使用原生 HTML5 + CSS3 + ES6+，禁止 Vue/React/jQuery/Bootstrap 等框架，禁止任何 CDN 引用；图标、图片、字体、ECharts 全部本地化。
- 后端使用 Node.js + Express + MySQL（mysql2 连接池），前后端分离，前端通过 fetch 调用 `/api/` 接口。
- 所有接口统一返回 `{ "code": 0, "msg": "...", "data": {...} }`；成功 `code=0`，未登录 `401`，业务失败为非 0。
- SQL 必须使用参数化查询；密码使用 scrypt 哈希存储（格式 `liu_scrypt$saltHex$hashHex`），不得存储明文。
- 登录 token 通过请求头 `Authorization: Bearer <token>` 传递，后台接口需管理员身份。
- 移动端页面 375–480px 适配，使用 Flex/Grid 与相对单位，禁止 float 布局。

## 4. 代码风格与注释

- 每个 HTML/CSS/JS 文件头部必须包含注释：姓名、学号、时间。
- 函数保持单一职责，关键逻辑写中文注释；接口错误需打印完整原始错误到服务端控制台。
- CSS 自定义属性统一使用 `--liu_` 前缀；动画关键帧使用 `liu_` 前缀。

## 5. 文档与记录

- `liutingxuan_prompt.md`：每次向 AI 发出指令后追加记录，禁止覆盖历史。
- `backend/liutingxuan_interface.md`：每次新增/修改接口后追加接口说明（路径、方法、参数、请求/响应示例）。
- `backend/liutingxuan_database.md`：每次建表/改表/插入数据后追加 SQL，保证可完整重建数据库。
- 文档仅供追加，不删除历史内容。

## 6. 本地运行

```bash
# 1. 启动 MySQL（本机 8.0.28，端口 3306）
# 2. 首次运行导入数据库：backend/sql/liutingxuan_schema.sql
cd backend
npm install        # 或 cnpm install
npm start          # http://localhost:9325
```

管理员账号：13800000001 / 123456（普通账号 13800000002 / 123456）。

## 7. 其他约定

- 密钥只写在 `backend/.env`，不进入代码与仓库。
- 提交信息使用 `feat:` / `fix:` / `docs:` / `chore:` 前缀，按功能粒度提交。
- 页面文字一律用 HTML 与 CSS 实现，禁止用带文字的截图充当页面图片。