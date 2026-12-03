# 淘宝网站的模仿与制作（移动端）

> 姓名：刘庭轩 | 学号：24001011018
> 课程：高级网页设计I 三级项目 | 端：移动端 | 后端路径：路径 A（Express + MySQL）

## 项目概况

本项目模仿淘宝 App 的移动端购物体验，使用原生 HTML5 + CSS3 + ES6+ 实现前台 9 个页面与后台管理端，配合 Express + MySQL 提供数据接口，并接入大模型（SiliconFlow DeepSeek）实现 AI 购物推荐、基于Item-CF 协同过滤实现“猜你喜欢”。

## 技术架构

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML/CSS/JavaScript（ES6+）、Flex/Grid、Canvas、本地 iconfont（remixicon） |
| 图表 | ECharts 5.4.3（本地文件，无 CDN） |
| 后端 | Node.js + Express、mysql2 连接池、HMAC token、scrypt 密码哈希 |
| 数据库 | MySQL 8.0（库名 liu_fullstack，表名统一 liu_ 前缀） |
| 大模型 | SiliconFlow `deepseek-ai/DeepSeek-V4-Flash`（后端代理调用） |
| 算法 | Item-CF 物品协同过滤（余弦相似度） |

## 目录结构

```
├── index.html / list.html / detail.html / search.html     # 浏览类页面
├── cart.html / login.html / register.html / profile.html  # 购物与账号页面
├── ai-assistant.html                                      # AI 购物助手
├── admin/                                                 # 后台管理（登录/仪表盘/商品/分类/用户）
├── css/ js/ images/ fonts/                                # 本地资源与脚本
├── backend/                                               # Express 后端与 MySQL 访问
│   ├── sql/liutingxuan_schema.sql                         # 建表与测试数据
│   ├── liutingxuan_database.md                            # 数据库文档
│   ├── liutingxuan_interface.md                           # 接口文档
│   └── liutingxuan_database_export.sql                    # 数据库导出
├── AGENTS.md                                              # 项目规则
├── liutingxuan_prompt.md                                  # 提示词记录
└── readme.md
```

## 本地运行步骤

1. 启动本机 MySQL（8.0，端口 3306，账号 root）。
2. 首次运行导入数据库：
   ```bash
   mysql -u root -p --default-character-set=utf8mb4 liu_fullstack < backend/sql/liutingxuan_schema.sql
   ```
3. 配置后端环境变量：将 `backend/.env.example` 复制为 `backend/.env`（若无示例文件，直接新建），至少包含：
   ```
   PORT=9325
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=你的数据库密码
   DB_NAME=liu_fullstack
   TOKEN_SECRET=任意随机字符串
   SILICONFLOW_API_KEY=你的 SiliconFlow 密钥（可留空，AI 功能会给出提示）
   SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4-Flash
   ```
4. 安装依赖并启动：
   ```bash
   cd backend
   npm install
   npm start
   ```
5. 浏览器访问 `http://localhost:9325/`。

测试账号：管理员 `13800000001 / 123456`；普通用户 `13800000002 / 123456`。

## 功能清单

- 前台 9 页：首页（轮播/金刚区/瀑布流/猜你喜欢/AI 悬浮入口）、列表、详情（URL 传参）、搜索、购物车、登录、注册、我的、AI 购物助手。
- 后台 5 页：管理员登录、仪表盘（ECharts 双图表）、商品管理、分类管理、用户管理（均含搜索、分页、增删改查）。
- AI 购物助手：后端按需求检索候选商品，再由大模型排序并给出推荐理由，未配置密钥时友好提示。
- 猜你喜欢：基于用户浏览/收藏/加购行为的 Item-CF 推荐，未登录使用热销兜底。

## 文档

- 接口文档：[backend/liutingxuan_interface.md](backend/liutingxuan_interface.md)
- 数据库文档：[backend/liutingxuan_database.md](backend/liutingxuan_database.md)
- 提示词记录：[liutingxuan_prompt.md](liutingxuan_prompt.md)
- 项目规则：[AGENTS.md](AGENTS.md)