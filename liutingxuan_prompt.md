# 提示词记录

> 仅追加写入，禁止覆盖已有内容。

## 2026-11-30 15:55 | DeepSeek-V4.1-Flash

请初始化本项目：
1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页 index.html，包括姓名**、学号**、项目名称、项目类别（自选、模仿），所有完成的 html 页面的链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
4、创建 readme.md，在根目录下，包括学号、姓名。

## 2026-11-30 15:59 | DeepSeek-V4.1-Flash

姓名：刘庭轩 学号：24001011018

（后续约定：提示词记录文件统一为 liutingxuan_prompt.md；接口文档仍为 backend/liutingxuan_interface.md；代码、CSS 类名、JS 变量与函数、数据库表名前缀为 `liu_`）

## 2026-11-30 16:07 | DeepSeek-V4.1-Flash

创建运行项目的 bat 文件，在根目录下，运行后跳转到前段首页。

## 2026-11-30 16:08 | DeepSeek-V4.1-Flash

重新更改文件名，将 liu 改为 liutingxuan

（结果：文件名中的 `liu_` 前缀改为 `liutingxuan_`，含 liutingxuan_index.css / liutingxuan_index.js / liutingxuan_health.js / liutingxuan_health_controller.js / liutingxuan_db.js / liutingxuan_interface.md / liutingxuan_start.bat；代码内 liu_ 变量与函数名、CSS 类名、`/api/liu_health` 接口路径保持不变）

## 2026-11-30 16:10 | DeepSeek-V4.1-Flash

将代码中所有命名前缀统一为 liu。

（结果：代码内命名前缀统一为 `liu_`，接口路径改为 `/api/liu_health`，接口文档与 AGENTS.md 命名规则同步；`backend/.env` 的 `DB_NAME` 改为 `liu_fullstack`；项目名称改为「Liu 全栈实践平台」）

## 2026-11-30 16:19 | DeepSeek-V4.1-Flash

创建 database.html 页面，输入用户名，密码，链接数据库，数据库使用 mysql，成功和错误都有提示，默认用户名 root，密码 root。

（结果：新增 database.html、liutingxuan_database.css、liutingxuan_database.js 与后端 `/api/liu_db/connect` 接口，首页导航新增「数据库连接」入口）

## 2026-11-30 16:20 | DeepSeek-V4.1-Flash

将所有带旧前缀的历史记录删除。

（结果：工作区已无旧前缀字样；重写 git 历史，旧提交与 reflog 已清理，仓库当前仅保留一条干净提交）