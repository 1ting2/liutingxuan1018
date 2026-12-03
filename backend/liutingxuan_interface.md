# 接口文档

> 仅追加写入，禁止覆盖已有内容。

## /api/yuan_health

- 接口路径：`/api/yuan_health`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://localhost:9325/api/yuan_health`
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "yuan_service": "yuan-backend",
    "yuan_port": 9325,
    "yuan_time": "2026-11-30 15:55:07"
  }
}
```

- 修改时间：2026-11-30 15:55

---

## /api/liu_health

- 接口路径：`/api/liu_health`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://localhost:9325/api/liu_health`
- 成功响应：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "liu_service": "liu-backend",
    "liu_port": 9325,
    "liu_time": "2026/12/3 16:45:52"
  }
}
```

- 修改时间：2026-12-03

## /api/liu_product/list

- 接口路径：`/api/liu_product/list`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10，最大 100 |
| liu_category_id | number | 否 | 分类 id 筛选 |
| sort | string | 否 | 排序：sales（默认，销量降序）/ price_asc / price_desc / new |

- 请求示例：`GET http://localhost:9325/api/liu_product/list?page=1&size=4`
- 成功响应（仅上架商品 liu_status=1，含分类名）：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_total": 12,
    "liu_page": 1,
    "liu_size": 4,
    "liu_list": [
      {
        "liu_id": 5,
        "liu_category_id": 3,
        "liu_title": "新疆阿克苏冰糖心苹果 5斤",
        "liu_subtitle": "产地直发 脆甜多汁",
        "liu_price": "39.90",
        "liu_original_price": "59.90",
        "liu_cover": "images/product-05.jpg",
        "liu_sales": 5820,
        "liu_stock": 1200,
        "liu_tags": "苹果,冰糖心,产地直发",
        "liu_status": 1,
        "liu_created_at": "2026-11-16T00:30:00.000Z",
        "liu_category_name": "食品生鲜"
      }
    ]
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "商品列表查询失败", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_product/detail

- 接口路径：`/api/liu_product/detail`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | number | 是 | 商品 id |

- 请求示例：`GET http://localhost:9325/api/liu_product/detail?id=1`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_id": 1,
    "liu_category_id": 1,
    "liu_title": "智能降噪蓝牙耳机 Pro",
    "liu_subtitle": "主动降噪 长续航 蓝牙5.3",
    "liu_price": "299.00",
    "liu_original_price": "499.00",
    "liu_cover": "images/product-01.jpg",
    "liu_sales": 1280,
    "liu_stock": 500,
    "liu_tags": "蓝牙耳机,主动降噪,长续航",
    "liu_status": 1,
    "liu_created_at": "2026-11-05T01:12:00.000Z",
    "liu_category_name": "数码家电",
    "liu_images": "images/product-01.jpg,images/product-01.jpg",
    "liu_detail": "采用新一代主动降噪芯片……"
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "缺少商品 id 参数", "data": null }
```

```json
{ "code": 404, "msg": "商品不存在", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_product/search

- 接口路径：`/api/liu_product/search`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| kw | string | 是 | 关键词，模糊匹配 liu_title / liu_subtitle / liu_tags |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10，最大 100 |

- 请求示例：`GET http://localhost:9325/api/liu_product/search?kw=苹果&page=1&size=2`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_total": 1,
    "liu_page": 1,
    "liu_size": 2,
    "liu_list": [
      {
        "liu_id": 5,
        "liu_title": "新疆阿克苏冰糖心苹果 5斤",
        "liu_price": "39.90",
        "liu_sales": 5820,
        "liu_category_name": "食品生鲜"
      }
    ]
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "商品搜索失败", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_product/hot

- 接口路径：`/api/liu_product/hot`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| size | number | 否 | 返回条数，默认 8，最大 50 |

- 请求示例：`GET http://localhost:9325/api/liu_product/hot?size=3`
- 成功响应（按 liu_sales 降序）：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": [
    { "liu_id": 5, "liu_title": "新疆阿克苏冰糖心苹果 5斤", "liu_sales": 5820, "liu_category_name": "食品生鲜" },
    { "liu_id": 11, "liu_title": "A5 硬壳方格笔记本", "liu_sales": 4380, "liu_category_name": "图书文具" },
    { "liu_id": 2, "liu_title": "65W 氮化镓快充充电器", "liu_sales": 3560, "liu_category_name": "数码家电" }
  ]
}
```

- 失败响应：

```json
{ "code": 1, "msg": "热销商品查询失败", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_category/list

- 接口路径：`/api/liu_category/list`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://localhost:9325/api/liu_category/list`
- 成功响应（按 liu_sort 升序，data 为数组）：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": [
    { "liu_id": 1, "liu_name": "数码家电", "liu_icon": "ri-smartphone-line", "liu_sort": 1, "liu_created_at": "2026-11-01T01:00:00.000Z" },
    { "liu_id": 2, "liu_name": "服饰鞋包", "liu_icon": "ri-shirt-line", "liu_sort": 2, "liu_created_at": "2026-11-01T01:00:00.000Z" }
  ]
}
```

- 失败响应：

```json
{ "code": 1, "msg": "分类列表查询失败", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_db/ping

- 接口路径：`/api/liu_db/ping`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://localhost:9325/api/liu_db/ping`
- 成功响应：

```json
{
  "code": 0,
  "msg": "数据库连接正常",
  "data": {
    "liu_connected": true,
    "liu_database": "liu_fullstack",
    "liu_version": "8.0.28"
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "数据库连接失败", "data": null }
```

- 修改时间：2026-12-03

## 鉴权说明（预留接口使用）

- 请求头：`Authorization: Bearer <token>`
- token 为 HMAC-SHA256 无状态签名，结构：`base64url(JSON{liu_user_id,liu_exp}) + "." + 签名`
- 未登录或 token 失效返回：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- 需要管理员权限（liu_is_admin=1）的接口无权限时返回：

```json
{ "code": 403, "msg": "无管理员权限", "data": null }
```

- /api 下未匹配的路径统一返回：

```json
{ "code": 404, "msg": "接口不存在", "data": null }
```

- 修改时间：2026-12-03

---

## 认证与收藏（Task 4）

## /api/liu_auth/register

- 接口路径：`/api/liu_auth/register`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| liu_phone | string | 是 | 手机号，需匹配 `^1[3-9]\d{9}$` |
| liu_password | string | 是 | 密码，长度 6-20 位 |
| liu_nickname | string | 否 | 昵称，缺省为 `用户` + 手机号后四位 |

- 请求示例：

```json
{ "liu_phone": "13900000009", "liu_password": "abc123", "liu_nickname": "新用户09" }
```

- 成功响应（注册成功并直接返回可登录 token）：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "liu_user": {
      "liu_id": 9,
      "liu_phone": "13900000009",
      "liu_nickname": "新用户09",
      "liu_avatar": "",
      "liu_is_admin": 0,
      "liu_created_at": "2026-12-03T08:54:56.000Z"
    },
    "liu_token": "eyJsaXVfdXNlcl9pZCI6OSwibGl1X2V4cCI6...（HMAC 签名）"
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "手机号格式不正确", "data": null }
```

```json
{ "code": 1, "msg": "密码长度需为 6-20 位", "data": null }
```

```json
{ "code": 1, "msg": "该手机号已注册", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_auth/login

- 接口路径：`/api/liu_auth/login`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| liu_phone | string | 是 | 手机号 |
| liu_password | string | 是 | 密码 |

- 请求示例：

```json
{ "liu_phone": "13800000001", "liu_password": "123456" }
```

- 成功响应：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "liu_token": "eyJsaXVfdXNlcl9pZCI6MSwibGl1X2V4cCI6...（HMAC 签名）",
    "liu_user": {
      "liu_id": 1,
      "liu_phone": "13800000001",
      "liu_nickname": "测试用户1",
      "liu_avatar": "",
      "liu_is_admin": 1
    }
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "手机号或密码错误", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_auth/me

- 接口路径：`/api/liu_auth/me`
- HTTP 方法：`GET`
- 请求参数：无，需请求头 `Authorization: Bearer <token>`
- 请求示例：`GET http://localhost:9325/api/liu_auth/me`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_id": 9,
    "liu_phone": "13900000009",
    "liu_nickname": "新用户09",
    "liu_avatar": "",
    "liu_is_admin": 0,
    "liu_created_at": "2026-12-03T08:54:56.000Z"
  }
}
```

- 失败响应：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_favorite/list

- 接口路径：`/api/liu_favorite/list`
- HTTP 方法：`GET`
- 请求参数：无，需请求头 `Authorization: Bearer <token>`
- 请求示例：`GET http://localhost:9325/api/liu_favorite/list`
- 成功响应（关联商品表与分类表，按收藏时间倒序，data 为数组）：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": [
    {
      "liu_id": 1,
      "liu_category_id": 1,
      "liu_title": "智能降噪蓝牙耳机 Pro",
      "liu_subtitle": "主动降噪 长续航 蓝牙5.3",
      "liu_price": "299.00",
      "liu_original_price": "499.00",
      "liu_cover": "images/product-01.jpg",
      "liu_sales": 1280,
      "liu_stock": 500,
      "liu_tags": "蓝牙耳机,主动降噪,长续航",
      "liu_status": 1,
      "liu_category_name": "数码家电",
      "liu_favorited_at": "2026-12-03T08:55:10.000Z"
    }
  ]
}
```

- 失败响应：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

```json
{ "code": 1, "msg": "收藏列表查询失败", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_favorite/toggle

- 接口路径：`/api/liu_favorite/toggle`
- HTTP 方法：`POST`
- 请求参数（JSON Body，需 token）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| liu_product_id | number | 是 | 商品 id |

- 请求示例：

```json
{ "liu_product_id": 1 }
```

- 成功响应（已收藏则取消，未收藏则新增；新增时向 liu_user_behavior 写入 type=2、weight=3，取消不删除行为记录）：

```json
{ "code": 0, "msg": "收藏成功", "data": { "liu_favorited": true } }
```

```json
{ "code": 0, "msg": "已取消收藏", "data": { "liu_favorited": false } }
```

- 失败响应：

```json
{ "code": 1, "msg": "缺少或非法的商品 id", "data": null }
```

```json
{ "code": 1, "msg": "商品不存在", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_behavior/view

- 接口路径：`/api/liu_behavior/view`
- HTTP 方法：`POST`
- 请求参数（JSON Body；token 可选）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| liu_product_id | number | 是 | 商品 id |

- 请求示例（带 token）：`POST http://localhost:9325/api/liu_behavior/view`，Body：`{ "liu_product_id": 1 }`
- 成功响应（登录用户写入 liu_user_behavior：type=1、weight=1；未登录直接返回成功不写库）：

```json
{ "code": 0, "msg": "浏览行为已记录", "data": { "liu_recorded": true } }
```

```json
{ "code": 0, "msg": "浏览行为已忽略（未登录）", "data": { "liu_recorded": false } }
```

- 失败响应：

```json
{ "code": 1, "msg": "缺少或非法的商品 id", "data": null }
```

- 修改时间：2026-12-03

---

## 后台管理（Task 5，全部需管理员 token）

> 未携带 token 或 token 失效、非管理员访问均返回：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

```json
{ "code": 401, "msg": "无管理员权限或未登录", "data": null }
```

## /api/liu_admin/products

### GET /api/liu_admin/products

- 接口路径：`/api/liu_admin/products`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| kw | string | 否 | 标题/标签模糊搜索 |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10，最大 100 |

- 请求示例：`GET http://localhost:9325/api/liu_admin/products?page=1&size=3`
- 成功响应（不区分上下架，含分类名）：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_total": 12,
    "liu_page": 1,
    "liu_size": 3,
    "liu_list": [
      {
        "liu_id": 12,
        "liu_category_id": 7,
        "liu_title": "儿童益智拼装积木",
        "liu_subtitle": "安全材质 亲子互动",
        "liu_price": "89.00",
        "liu_original_price": "129.00",
        "liu_cover": "images/product-12.jpg",
        "liu_images": "images/product-12.jpg",
        "liu_detail": "……",
        "liu_sales": 960,
        "liu_stock": 800,
        "liu_tags": "积木,益智,儿童",
        "liu_status": 1,
        "liu_created_at": "2026-11-20T00:00:00.000Z",
        "liu_category_name": "母婴玩具"
      }
    ]
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "商品列表查询失败", "data": null }
```

### POST /api/liu_admin/products

- 接口路径：`/api/liu_admin/products`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| liu_title | string | 是 | 商品标题 |
| liu_price | number | 是 | 价格，≥0 |
| liu_category_id | number | 是 | 分类 id，需存在 |
| liu_subtitle | string | 否 | 副标题 |
| liu_original_price | number | 否 | 原价 |
| liu_cover | string | 否 | 封面图 |
| liu_images | string | 否 | 图集，逗号分隔 |
| liu_detail | string | 否 | 详情 |
| liu_sales | number | 否 | 销量，默认 0 |
| liu_stock | number | 否 | 库存，默认 999 |
| liu_tags | string | 否 | 标签 |
| liu_status | number | 否 | 上下架，默认 1 |

- 请求示例：

```json
{ "liu_title": "接口测试商品", "liu_price": 1.23, "liu_category_id": 1, "liu_tags": "测试,临时" }
```

- 成功响应（返回新增后的完整商品）：

```json
{
  "code": 0,
  "msg": "商品新增成功",
  "data": {
    "liu_id": 13,
    "liu_category_id": 1,
    "liu_title": "接口测试商品",
    "liu_price": "1.23",
    "liu_stock": 999,
    "liu_status": 1,
    "liu_category_name": "数码家电"
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "商品标题不能为空", "data": null }
```

```json
{ "code": 1, "msg": "商品价格不合法", "data": null }
```

```json
{ "code": 1, "msg": "分类不存在", "data": null }
```

### PUT /api/liu_admin/products/:id

- 接口路径：`/api/liu_admin/products/:id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `id` 为商品 id；Body 为上述可更新字段的任意子集
- 请求示例：`PUT http://localhost:9325/api/liu_admin/products/13`，Body：`{ "liu_price": 2.34, "liu_status": 0 }`
- 成功响应：

```json
{
  "code": 0,
  "msg": "商品更新成功",
  "data": { "liu_id": 13, "liu_title": "接口测试商品", "liu_price": "2.34", "liu_status": 0 }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "商品不存在", "data": null }
```

```json
{ "code": 1, "msg": "没有可更新的字段", "data": null }
```

### DELETE /api/liu_admin/products/:id

- 接口路径：`/api/liu_admin/products/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id` 为商品 id
- 请求示例：`DELETE http://localhost:9325/api/liu_admin/products/13`
- 说明：物理删除，事务内先删除该商品的关联收藏与行为记录，避免外键报错
- 成功响应：

```json
{ "code": 0, "msg": "商品删除成功", "data": { "liu_id": 13 } }
```

- 失败响应：

```json
{ "code": 1, "msg": "商品不存在", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_admin/categories

### GET /api/liu_admin/categories

- 接口路径：`/api/liu_admin/categories`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| kw | string | 否 | 分类名称模糊搜索 |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10，最大 100 |

- 请求示例：`GET http://localhost:9325/api/liu_admin/categories?page=1&size=3`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_total": 8,
    "liu_page": 1,
    "liu_size": 3,
    "liu_list": [
      { "liu_id": 1, "liu_name": "数码家电", "liu_icon": "ri-smartphone-line", "liu_sort": 1, "liu_created_at": "2026-11-01T01:00:00.000Z" }
    ]
  }
}
```

### POST /api/liu_admin/categories

- 接口路径：`/api/liu_admin/categories`
- HTTP 方法：`POST`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| liu_name | string | 是 | 分类名称 |
| liu_icon | string | 否 | 图标类名 |
| liu_sort | number | 否 | 排序值，默认 0 |

- 请求示例：

```json
{ "liu_name": "临时分类", "liu_icon": "ri-test-line", "liu_sort": 99 }
```

- 成功响应：

```json
{ "code": 0, "msg": "分类新增成功", "data": { "liu_id": 9, "liu_name": "临时分类", "liu_icon": "ri-test-line", "liu_sort": 99 } }
```

- 失败响应：

```json
{ "code": 1, "msg": "分类名称不能为空", "data": null }
```

### PUT /api/liu_admin/categories/:id

- 接口路径：`/api/liu_admin/categories/:id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `id`；Body 可含 `liu_name` / `liu_icon` / `liu_sort`
- 请求示例：`PUT http://localhost:9325/api/liu_admin/categories/9`，Body：`{ "liu_name": "临时分类改", "liu_sort": 98 }`
- 成功响应：

```json
{ "code": 0, "msg": "分类更新成功", "data": { "liu_id": 9, "liu_name": "临时分类改", "liu_sort": 98 } }
```

- 失败响应：

```json
{ "code": 1, "msg": "分类不存在", "data": null }
```

```json
{ "code": 1, "msg": "没有可更新的字段", "data": null }
```

### DELETE /api/liu_admin/categories/:id

- 接口路径：`/api/liu_admin/categories/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 请求示例：`DELETE http://localhost:9325/api/liu_admin/categories/9`
- 说明：删除前校验分类下是否仍有商品
- 成功响应：

```json
{ "code": 0, "msg": "分类删除成功", "data": { "liu_id": 9 } }
```

- 失败响应：

```json
{ "code": 1, "msg": "该分类下存在商品，无法删除", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_admin/users

### GET /api/liu_admin/users

- 接口路径：`/api/liu_admin/users`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| kw | string | 否 | 手机号/昵称模糊搜索 |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10，最大 100 |

- 请求示例：`GET http://localhost:9325/api/liu_admin/users?kw=139000&page=1&size=10`
- 成功响应（不含密码哈希）：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_total": 1,
    "liu_page": 1,
    "liu_size": 10,
    "liu_list": [
      { "liu_id": 9, "liu_phone": "13900000009", "liu_nickname": "新用户09", "liu_avatar": "", "liu_is_admin": 0, "liu_created_at": "2026-12-03T08:54:56.000Z" }
    ]
  }
}
```

### PUT /api/liu_admin/users/:id

- 接口路径：`/api/liu_admin/users/:id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `id`；Body 仅允许 `liu_nickname`、`liu_is_admin`（0/1）
- 请求示例：`PUT http://localhost:9325/api/liu_admin/users/9`，Body：`{ "liu_nickname": "新用户09" }`
- 成功响应：

```json
{ "code": 0, "msg": "用户更新成功", "data": { "liu_id": 9, "liu_phone": "13900000009", "liu_nickname": "新用户09", "liu_is_admin": 0 } }
```

- 失败响应：

```json
{ "code": 1, "msg": "用户不存在", "data": null }
```

```json
{ "code": 1, "msg": "仅允许修改昵称与是否管理员", "data": null }
```

### DELETE /api/liu_admin/users/:id

- 接口路径：`/api/liu_admin/users/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 请求示例：`DELETE http://localhost:9325/api/liu_admin/users/2`
- 说明：禁止删除当前登录用户与最后一个管理员；删除时事务内清理其收藏与行为记录
- 成功响应：

```json
{ "code": 0, "msg": "用户删除成功", "data": { "liu_id": 2 } }
```

- 失败响应：

```json
{ "code": 1, "msg": "不能删除当前登录用户", "data": null }
```

```json
{ "code": 1, "msg": "不能删除最后一个管理员", "data": null }
```

- 修改时间：2026-12-03

## /api/liu_admin/stats

- 接口路径：`/api/liu_admin/stats`
- HTTP 方法：`GET`
- 请求参数：无，需管理员 token
- 请求示例：`GET http://localhost:9325/api/liu_admin/stats`
- 成功响应（分类商品数来自 GROUP BY；趋势为最近 7 天按天新增用户，无数据补 0）：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_category_stats": [
      { "liu_name": "数码家电", "liu_count": 2 },
      { "liu_name": "服饰鞋包", "liu_count": 2 }
    ],
    "liu_user_trend": [
      { "liu_date": "2026-11-27", "liu_count": 0 },
      { "liu_date": "2026-11-28", "liu_count": 0 },
      { "liu_date": "2026-11-29", "liu_count": 0 },
      { "liu_date": "2026-11-30", "liu_count": 0 },
      { "liu_date": "2026-12-01", "liu_count": 0 },
      { "liu_date": "2026-12-02", "liu_count": 0 },
      { "liu_date": "2026-12-03", "liu_count": 1 }
    ]
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "统计数据查询失败", "data": null }
```

- 修改时间：2026-12-03

---

## AI 购物推荐（Task 9.1）

## /api/liu_ai/recommend

- 接口路径：`/api/liu_ai/recommend`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| liu_query | string | 是 | 用户购物需求，如“200元以内的无线鼠标” |
| liu_history | array | 否 | 历史对话，格式 `[{ role, content }]`，仅取 user/assistant 角色，最多最近 6 条 |

- 处理逻辑：
  1. 按空格与中英文标点切分 `liu_query`，保留长度 ≥2 的关键词，在 `liu_title` / `liu_subtitle` / `liu_tags` 中 LIKE 检索候选商品（最多 10 条）；若出现“N元以内 / N元以下”则叠加 `liu_price <= N` 条件。
  2. 关键词无命中时取热销前 10 条作为候选。
  3. 将候选商品与提示词发送给 SiliconFlow Chat Completions（`SILICONFLOW_API_KEY` / `SILICONFLOW_MODEL` / `SILICONFLOW_BASE_URL`，20 秒超时），要求模型只返回 JSON，且不得编造候选以外的商品。
  4. 解析模型返回（兼容 ```json 代码块与首尾花括号容错），按商品 id 合并数据库中的标题、价格、封面、销量后返回。
- 请求示例：

```json
{ "liu_query": "降噪蓝牙耳机", "liu_history": [{ "role": "user", "content": "我想买个耳机" }] }
```

- 成功响应：

```json
{
  "code": 0,
  "msg": "推荐成功",
  "data": {
    "liu_reply": "根据你的需求，优先推荐降噪与续航兼顾的耳机。",
    "liu_items": [
      {
        "liu_id": 1,
        "liu_title": "智能降噪蓝牙耳机 Pro",
        "liu_price": "299.00",
        "liu_cover": "images/product-01.jpg",
        "liu_reason": "主动降噪，长续航，适合通勤",
        "liu_sales": 1280
      }
    ]
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "请输入购物需求", "data": null }
```

```json
{ "code": 1, "msg": "未配置 AI 服务密钥，请在 backend/.env 中填写 SILICONFLOW_API_KEY", "data": null }
```

```json
{ "code": 1, "msg": "AI 服务响应超时，请稍后重试", "data": null }
```

```json
{ "code": 1, "msg": "AI 返回内容解析失败，请稍后重试", "data": null }
```

```json
{ "code": 1, "msg": "AI 服务暂时不可用（状态码 401）", "data": null }
```

- 修改时间：2026-12-03

---

## 猜你喜欢（Item-CF，Task 10.1）

## /api/liu_recommend

- 接口路径：`/api/liu_recommend`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| size | number | 否 | 返回条数，默认 6，最大 20 |

- 请求头：`Authorization: Bearer <token>`（可选；缺失、无效或过期均按游客处理）
- 处理逻辑：
  1. 读取 `liu_user_behavior` 构建“商品-用户”评分矩阵，同一用户对同一商品取最高权重。
  2. 以用户对商品的权重向量计算商品间余弦相似度。
  3. 对目标用户已行为商品取最相似 K=10 商品，过滤已看过商品，按相似度 × 行为权重累加后取 TopN。
  4. 登录且存在行为数据返回 CF 结果；否则返回热销商品兜底。
- 请求示例：`GET http://localhost:9325/api/liu_recommend?size=6`
- 成功响应（登录且有行为数据，`liu_source=cf`）：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_items": [
      {
        "liu_id": 10,
        "liu_category_id": 4,
        "liu_title": "专业减震跑步鞋",
        "liu_subtitle": "缓震回弹 透气网面",
        "liu_price": "259.00",
        "liu_original_price": "399.00",
        "liu_cover": "images/product-10.jpg",
        "liu_sales": 1180,
        "liu_stock": 600,
        "liu_tags": "跑步鞋,减震,透气",
        "liu_status": 1,
        "liu_created_at": "2026-11-14T00:20:00.000Z",
        "liu_category_name": "运动户外"
      }
    ],
    "liu_source": "cf"
  }
}
```

- 成功响应（游客或登录但无行为数据，`liu_source=hot`，按销量降序）：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "liu_items": [
      { "liu_id": 5, "liu_title": "新疆阿克苏冰糖心苹果 5斤", "liu_price": "39.90", "liu_sales": 5820 },
      { "liu_id": 11, "liu_title": "A5 硬壳方格笔记本", "liu_price": "19.90", "liu_sales": 4380 }
    ],
    "liu_source": "hot"
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "推荐商品查询失败", "data": null }
```

- 修改时间：2026-12-03

## 后台管理 - 新增用户（2026-12-03）

### POST /api/liu_admin/users

- 接口路径：`/api/liu_admin/users`
- HTTP 方法：`POST`
- 鉴权：需管理员 token，请求头 `Authorization: Bearer <token>`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| liu_phone | string | 是 | 手机号，需满足 `^1[3-9]\d{9}$`，且全局唯一 |
| liu_nickname | string | 是 | 昵称，1-50 个字符 |
| liu_password | string | 否 | 密码，6-20 位；留空默认 `123456` |
| liu_is_admin | number | 否 | 是否管理员：0 否（默认）/ 1 是 |

- 请求示例：

```http
POST http://localhost:9325/api/liu_admin/users
Authorization: Bearer <token>
Content-Type: application/json

{ "liu_phone": "13900001111", "liu_nickname": "测试新增用户", "liu_password": "abc123", "liu_is_admin": 0 }
```

- 成功响应（返回新用户，不含密码哈希）：

```json
{
  "code": 0,
  "msg": "用户新增成功",
  "data": {
    "liu_id": 10,
    "liu_phone": "13900001111",
    "liu_nickname": "测试新增用户",
    "liu_avatar": "",
    "liu_is_admin": 0,
    "liu_created_at": "2026-12-03T09:00:00.000Z"
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "手机号格式不正确", "data": null }
```

```json
{ "code": 1, "msg": "该手机号已存在", "data": null }
```

```json
{ "code": 1, "msg": "密码长度需为 6-20 位", "data": null }
```

```json
{ "code": 1, "msg": "管理员标记仅允许 0 或 1", "data": null }
```

```json
{ "code": 1, "msg": "昵称不能为空", "data": null }
```

- 修改时间：2026-12-03
