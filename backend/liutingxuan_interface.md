# 接口文档

> 仅追加写入，禁止覆盖已有内容。

## /api/liu_health

- 接口路径：`/api/liu_health`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://localhost:9325/api/liu_health`
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "liu_service": "liu-backend",
    "liu_port": 9325,
    "liu_time": "2026-11-30 15:55:07"
  }
}
```

- 修改时间：2026-11-30 15:55

## /api/liu_db/connect

- 接口路径：`/api/liu_db/connect`
- HTTP 方法：`POST`
- 请求参数：`liu_user`（数据库用户名，必填）、`liu_password`（数据库密码，可为空字符串）
- 请求示例：

```json
{
  "liu_user": "root",
  "liu_password": "root"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "liu_host": "127.0.0.1",
    "liu_port": 3306,
    "liu_user": "root",
    "liu_version": "8.0.36",
    "liu_account": "root@localhost"
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：connect ECONNREFUSED 127.0.0.1:3306",
  "data": null
}
```

- 修改时间：2026-11-30 16:18