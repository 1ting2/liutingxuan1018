# 淘宝移动端模仿课程项目 - 数据库说明与测试数据

> 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash

> 仅追加写入，禁止覆盖已有内容。

## 文件说明

- 对应 SQL 文件：`backend/sql/liutingxuan_schema.sql`
- 数据库：`liu_fullstack`（MySQL 8.0.28，127.0.0.1:3306）
- 字符集与排序规则：`utf8mb4` / `utf8mb4_general_ci`
- 所有表名、字段名均以 `liu_` 开头
- 执行顺序：DROP TABLE（按外键依赖逆序）-> CREATE TABLE -> INSERT 测试数据
- 测试用户密码明文统一为 `123456`，存储格式为 `liu_scrypt$<saltHex>$<hashHex>`（scrypt，salt 16 字节，keylen 64）

## 完整建表与测试数据 SQL

```sql
-- =============================================================
-- 淘宝移动端模仿课程项目 - 数据库结构与测试数据
-- 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-- 说明：本文件仅追加写入，禁止覆盖已有内容。
-- 字符集：UTF-8（utf8mb4），数据库：liu_fullstack
-- 执行顺序：DROP（逆序） -> CREATE -> INSERT
-- =============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -------------------------------------------------------------
-- 1. 删除旧表（按外键依赖逆序）
-- -------------------------------------------------------------
DROP TABLE IF EXISTS liu_user_behavior;
DROP TABLE IF EXISTS liu_favorite;
DROP TABLE IF EXISTS liu_product;
DROP TABLE IF EXISTS liu_category;
DROP TABLE IF EXISTS liu_user;

SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------
-- 2. 建表
-- -------------------------------------------------------------

-- 2.1 用户表
CREATE TABLE liu_user (
  liu_id INT NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  liu_phone VARCHAR(20) NOT NULL COMMENT '手机号',
  liu_nickname VARCHAR(50) DEFAULT NULL COMMENT '昵称',
  liu_password_hash VARCHAR(255) NOT NULL COMMENT '密码哈希',
  liu_avatar VARCHAR(255) DEFAULT '' COMMENT '头像地址',
  liu_is_admin TINYINT DEFAULT 0 COMMENT '是否管理员：0否 1是',
  liu_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (liu_id),
  UNIQUE KEY uk_liu_user_phone (liu_phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';

-- 2.2 商品分类表
CREATE TABLE liu_category (
  liu_id INT NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  liu_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  liu_icon VARCHAR(50) DEFAULT NULL COMMENT 'remixicon 类名',
  liu_sort INT DEFAULT 0 COMMENT '排序值',
  liu_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (liu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品分类表';

-- 2.3 商品表
CREATE TABLE liu_product (
  liu_id INT NOT NULL AUTO_INCREMENT COMMENT '商品主键',
  liu_category_id INT NOT NULL COMMENT '分类ID',
  liu_title VARCHAR(120) NOT NULL COMMENT '商品标题',
  liu_subtitle VARCHAR(200) DEFAULT NULL COMMENT '副标题',
  liu_price DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '售价',
  liu_original_price DECIMAL(10,2) DEFAULT NULL COMMENT '原价',
  liu_cover VARCHAR(255) DEFAULT NULL COMMENT '封面图',
  liu_images TEXT COMMENT '轮播图，英文逗号分隔',
  liu_detail TEXT COMMENT '商品详情',
  liu_sales INT DEFAULT 0 COMMENT '销量',
  liu_stock INT DEFAULT 999 COMMENT '库存',
  liu_tags VARCHAR(200) DEFAULT NULL COMMENT '标签，英文逗号分隔',
  liu_status TINYINT DEFAULT 1 COMMENT '状态：1上架 0下架',
  liu_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (liu_id),
  KEY idx_liu_product_category (liu_category_id),
  KEY idx_liu_product_status (liu_status),
  CONSTRAINT fk_liu_product_category FOREIGN KEY (liu_category_id)
    REFERENCES liu_category (liu_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品表';

-- 2.4 收藏表
CREATE TABLE liu_favorite (
  liu_id INT NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  liu_user_id INT NOT NULL COMMENT '用户ID',
  liu_product_id INT NOT NULL COMMENT '商品ID',
  liu_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (liu_id),
  UNIQUE KEY uk_liu_favorite_user_product (liu_user_id, liu_product_id),
  KEY idx_liu_favorite_product (liu_product_id),
  CONSTRAINT fk_liu_favorite_user FOREIGN KEY (liu_user_id)
    REFERENCES liu_user (liu_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_liu_favorite_product FOREIGN KEY (liu_product_id)
    REFERENCES liu_product (liu_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='收藏表';

-- 2.5 用户行为表
CREATE TABLE liu_user_behavior (
  liu_id INT NOT NULL AUTO_INCREMENT COMMENT '行为主键',
  liu_user_id INT NOT NULL COMMENT '用户ID',
  liu_product_id INT NOT NULL COMMENT '商品ID',
  liu_behavior_type TINYINT NOT NULL COMMENT '行为类型：1浏览 2收藏 3加购',
  liu_weight INT NOT NULL COMMENT '行为权重：1/3/5',
  liu_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '行为时间',
  PRIMARY KEY (liu_id),
  KEY idx_liu_behavior_user (liu_user_id),
  KEY idx_liu_behavior_product (liu_product_id),
  KEY idx_liu_behavior_type (liu_behavior_type),
  CONSTRAINT fk_liu_behavior_user FOREIGN KEY (liu_user_id)
    REFERENCES liu_user (liu_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_liu_behavior_product FOREIGN KEY (liu_product_id)
    REFERENCES liu_product (liu_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户行为表';

-- -------------------------------------------------------------
-- 3. 测试数据
-- -------------------------------------------------------------

-- 3.1 用户（密码统一 123456，scrypt 格式：liu_scrypt$saltHex$hashHex）
INSERT INTO liu_user (liu_phone, liu_nickname, liu_password_hash, liu_avatar, liu_is_admin, liu_created_at) VALUES
('13800000001', '测试用户1', 'liu_scrypt$11093cd9e3b31b47bfd4944bb0eaee9f$6275ee0b8c2a469682f9b091928988588e7762f7c6cc97a0d78880abca5a4637b8ca0d0b6f95cb3bede100478f9d22264c188e6c25f55faf826d9e4be8fb6d4a', '', 1, '2026-11-01 09:00:00'),
('13800000002', '测试用户2', 'liu_scrypt$f0a5c7c540f4b7a47e7f1b6656f64eec$204a6efda422488e20a756eed1744a27562df235b2f6a780afafabd73cd16dcdf13e5ddec3a74ab9ed5ffdd649ad49494833556d8aeb794d76c5a757f121bae9', '', 0, '2026-11-01 10:10:00'),
('13800000003', '测试用户3', 'liu_scrypt$87422bec009ad8f1650f19a16c913662$7b0633f4b5e8c7a833e15ae940fe42b27e5a171a44708aac062edd1051e95b067a780bcd69e46c98a9570c3d5b4d6ef18af05007bc430e13b74198780793d9f3', '', 0, '2026-11-02 11:20:00'),
('13800000004', '测试用户4', 'liu_scrypt$493cebad9551be93881962fc56ad9144$b931ff4abbf5762416e95fff049bcc3249cde64b4ff72e9370536075a91f42810e0b3ccf9221c987b73c49e9e7d3ddcbe1184bc7b2b9d50dabeece8e4e606d16', '', 0, '2026-11-03 12:30:00'),
('13800000005', '测试用户5', 'liu_scrypt$4ebce695ee6b6dfecdf997b7d1d89686$823ed0ea59f934110da25f90c0f403da1880df41824a89cbc3804f83586dc2c67ce23ff3477e1aa4051e315274798ca3d91f79ca3b73f678c91cb0cfdbbd15f7', '', 0, '2026-11-04 13:40:00'),
('13800000006', '测试用户6', 'liu_scrypt$c6de2e93981ddb9b13b79e07f6db9956$55d89db2ec6b33946bf9a7b53bc26275b7ee152025ce2a01f01e496c78d0e50da67483af8cd3064bbff4091ea6f0d749a5887e860dcd6aa6c5c2b0ceeb66e681', '', 0, '2026-11-05 14:50:00'),
('13800000007', '测试用户7', 'liu_scrypt$9783f27068812c1f95323cd96a56483c$b9eb5a694bd3f953f6bc5abb6a5d23163d4e776f468b8d0007a4b26315a960fda6fb4fc62820506e6346350d06dfc075052cd81a94166ed0e33e4a4f37fe6ad4', '', 0, '2026-11-06 15:00:00'),
('13800000008', '测试用户8', 'liu_scrypt$96a1d492c10484d189ae0d8059f22901$87e1049e8d34d2bda7430018415800b9330d0eb472de9e86a97e99c7f1217277c0bfb9c16b6bfd0124a7b1dd447f8b0133723cd867a360bd99229e2aa5105d6f', '', 0, '2026-11-07 16:10:00');

-- 3.2 商品分类
INSERT INTO liu_category (liu_name, liu_icon, liu_sort, liu_created_at) VALUES
('数码家电', 'ri-smartphone-line', 1, '2026-11-01 09:00:00'),
('服饰鞋包', 'ri-shirt-line', 2, '2026-11-01 09:00:00'),
('食品生鲜', 'ri-apple-line', 3, '2026-11-01 09:00:00'),
('家居日用', 'ri-home-4-line', 4, '2026-11-01 09:00:00'),
('美妆个护', 'ri-magic-line', 5, '2026-11-01 09:00:00'),
('运动户外', 'ri-basketball-line', 6, '2026-11-01 09:00:00'),
('图书文具', 'ri-book-open-line', 7, '2026-11-01 09:00:00'),
('母婴玩具', 'ri-bear-smile-line', 8, '2026-11-01 09:00:00');

-- 3.3 商品
INSERT INTO liu_product (liu_category_id, liu_title, liu_subtitle, liu_price, liu_original_price, liu_cover, liu_images, liu_detail, liu_sales, liu_stock, liu_tags, liu_status, liu_created_at) VALUES
(1, '智能降噪蓝牙耳机 Pro', '主动降噪 长续航 蓝牙5.3', 299.00, 499.00, 'images/product-01.jpg', 'images/product-01.jpg,images/product-01.jpg', '采用新一代主动降噪芯片，可有效屏蔽通勤与办公环境中的低频噪声；双麦克风通话降噪让语音清晰自然。单次续航可达 8 小时，配合充电盒总续航 32 小时，支持快充与蓝牙 5.3 稳定连接，轻巧入耳佩戴舒适。', 1280, 500, '蓝牙耳机,主动降噪,长续航', 1, '2026-11-05 09:12:00'),
(1, '65W 氮化镓快充充电器', '小巧便携 多协议兼容', 89.00, 129.00, 'images/product-02.jpg', 'images/product-02.jpg,images/product-02.jpg', '65W 大功率氮化镓方案，体积比传统充电器缩小约一半，却能同时为手机、平板和轻薄本快速充电。支持 PD3.0、QC4+ 等多种快充协议，内置多重安全保护，折叠插脚便于收纳携带，出差旅行一个就够。', 3560, 999, '氮化镓,快充,便携', 1, '2026-11-08 14:20:00'),
(2, '纯棉宽松圆领短袖T恤', '亲肤透气 不易变形', 59.00, 99.00, 'images/product-03.jpg', 'images/product-03.jpg,images/product-03.jpg', '精选新疆长绒棉，克重适中不透不闷，亲肤柔软且吸汗透气。宽松圆领版型修饰肩颈线条，久穿不易变形起球，水洗后依旧保持挺括。日常通勤、居家休闲都好搭配，多色可选满足不同风格。', 2140, 800, '纯棉,T恤,宽松', 1, '2026-11-10 11:05:00'),
(2, '轻量防泼水双肩背包', '电脑隔层 减压背负', 169.00, 259.00, 'images/product-04.jpg', 'images/product-04.jpg,images/product-04.jpg', '轻量化防泼水面料搭配合理分仓设计，15.6 英寸笔记本电脑拥有独立缓震隔层。肩带加宽减压，背部透气网面久背不闷；侧袋可放水杯雨伞，隐藏防盗口袋守护贵重物品，通勤出差与短途旅行皆适用。', 960, 420, '双肩包,防泼水,电脑包', 1, '2026-11-13 16:40:00'),
(3, '新疆阿克苏冰糖心苹果 5斤', '产地直发 脆甜多汁', 39.90, 59.90, 'images/product-05.jpg', 'images/product-05.jpg,images/product-05.jpg', '产自新疆阿克苏核心产区，昼夜温差大、日照充足，果肉细腻脆甜，切开可见晶莹冰糖心。全程人工精选，单果大小均匀，皮薄多汁入口清甜。产地直发减少中转，坏果包赔，是家庭日常分享的优选水果。', 5820, 1200, '苹果,冰糖心,产地直发', 1, '2026-11-16 08:30:00'),
(3, '云南高山现摘蓝莓 2盒', '冷链锁鲜 果粉完整', 49.90, 79.90, 'images/product-06.jpg', 'images/product-06.jpg,images/product-06.jpg', '来自云南高山种植基地的当季蓝莓，海拔高、光照足，果实饱满紧实，表面果粉完整。入口酸甜平衡、汁水丰盈，富含花青素。全程冷链配送锁住新鲜，开盒即可食用，适合早餐、酸奶与烘焙搭配。', 1860, 600, '蓝莓,新鲜水果,冷链', 1, '2026-11-18 15:10:00'),
(4, '北欧简约陶瓷马克杯', '高温烧制 细腻釉面', 29.90, 49.90, 'images/product-07.jpg', 'images/product-07.jpg,images/product-07.jpg', '选用优质陶瓷高温烧制，釉面细腻光滑，色泽温润自然。杯身线条简约，握感舒适，容量适中，适合咖啡、牛奶与日常饮水。杯口圆润不割嘴，清洗方便，可放入洗碗机，为桌面增添一份北欧质感。', 3240, 1500, '马克杯,陶瓷,北欧风', 1, '2026-11-21 10:25:00'),
(4, '抗菌加厚珊瑚绒浴巾', '柔软吸水 不易掉毛', 45.00, 69.00, 'images/product-08.jpg', 'images/product-08.jpg,images/product-08.jpg', '加厚珊瑚绒面料柔软亲肤，吸水迅速且不易掉毛，沐浴后轻轻一裹即可快速吸干水分。抗菌工艺减少异味与细菌滋生，包边细密牢固，多次洗涤依然蓬松。尺寸宽大包裹性好，四季皆可使用。', 1420, 900, '浴巾,珊瑚绒,抗菌', 1, '2026-11-23 17:05:00'),
(5, '氨基酸温和洁面乳 120g', '温和清洁 洗后不紧绷', 69.00, 99.00, 'images/product-09.jpg', 'images/product-09.jpg,images/product-09.jpg', '采用氨基酸温和清洁体系，泡沫细腻绵密，能带走多余油脂与日常污垢，同时保留肌肤水分。洗后不紧绷不假滑，敏感肌也可安心使用。添加舒缓保湿成分，早晚清洁一步到位，帮助维持肌肤清爽稳定状态。', 2760, 700, '氨基酸,洁面乳,温和', 1, '2026-11-25 13:45:00'),
(6, '专业减震跑步鞋', '高回弹中底 透气耐磨', 259.00, 399.00, 'images/product-10.jpg', 'images/product-10.jpg,images/product-10.jpg', '中底采用高回弹缓震材料，有效吸收落地冲击，长时间跑步双脚依然轻松。鞋面透气网布包裹贴合，排汗不闷脚；橡胶大底纹路抓地耐磨，湿滑路面也稳步前行。适合日常慢跑、健身与城市通勤多种场景。', 1180, 360, '跑步鞋,减震,透气', 1, '2026-11-28 09:55:00'),
(7, 'A5 硬壳方格笔记本', '180度平摊 护眼纸张', 19.90, 29.90, 'images/product-11.jpg', 'images/product-11.jpg,images/product-11.jpg', 'A5 尺寸硬壳方格笔记本，封面耐磨抗压，内页选用护眼米白纸张，书写顺滑不易洇墨。方格布局适合做笔记、画表格与手账排版，180 度平摊设计让记录更顺手。附赠书签带与松紧绑带，随身携带方便。', 4380, 2000, '笔记本,方格,学生文具', 1, '2026-11-30 18:15:00'),
(8, '儿童益智积木套装 120粒', '大颗粒 安全圆角', 79.00, 119.00, 'images/product-12.jpg', 'images/product-12.jpg,images/product-12.jpg', '120 粒大颗粒益智积木，边角圆润无毛刺，食品级安全材质让家长更放心。多种颜色与形状自由拼搭，锻炼孩子动手能力、空间想象与逻辑思维。配有收纳盒与图示手册，亲子互动与独立玩耍都合适。', 890, 650, '积木,益智,儿童玩具', 1, '2026-12-02 10:05:00');

-- 3.4 收藏（不同用户 / 不同商品）
INSERT INTO liu_favorite (liu_user_id, liu_product_id, liu_created_at) VALUES
(2, 1, '2026-11-20 10:02:00'),
(2, 3, '2026-11-20 10:04:00'),
(3, 2, '2026-11-21 09:16:00'),
(3, 10, '2026-11-21 09:19:00'),
(4, 5, '2026-11-22 11:23:00'),
(4, 7, '2026-11-22 11:31:00'),
(5, 9, '2026-11-23 14:06:00'),
(5, 12, '2026-11-23 14:13:00'),
(6, 4, '2026-11-24 16:31:00'),
(6, 6, '2026-11-24 16:34:00'),
(7, 8, '2026-11-25 19:41:00'),
(8, 11, '2026-11-26 08:51:00');

-- 3.5 用户行为（1浏览/1、2收藏/3、3加购/5）
INSERT INTO liu_user_behavior (liu_user_id, liu_product_id, liu_behavior_type, liu_weight, liu_created_at) VALUES
(2, 1, 1, 1, '2026-11-20 10:01:00'),
(2, 3, 2, 3, '2026-11-20 10:03:00'),
(3, 2, 1, 1, '2026-11-21 09:15:00'),
(3, 10, 3, 5, '2026-11-21 09:18:00'),
(4, 5, 1, 1, '2026-11-22 11:22:00'),
(4, 5, 3, 5, '2026-11-22 11:25:00'),
(4, 7, 2, 3, '2026-11-22 11:30:00'),
(5, 9, 1, 1, '2026-11-23 14:05:00'),
(5, 9, 3, 5, '2026-11-23 14:08:00'),
(5, 12, 2, 3, '2026-11-23 14:12:00'),
(6, 4, 1, 1, '2026-11-24 16:30:00'),
(6, 6, 2, 3, '2026-11-24 16:33:00'),
(6, 10, 3, 5, '2026-11-24 16:38:00'),
(7, 8, 1, 1, '2026-11-25 19:40:00'),
(7, 8, 3, 5, '2026-11-25 19:44:00'),
(8, 11, 1, 1, '2026-11-26 08:50:00'),
(8, 11, 2, 3, '2026-11-26 08:53:00'),
(1, 1, 1, 1, '2026-11-27 12:10:00'),
(1, 2, 3, 5, '2026-11-27 12:15:00'),
(2, 5, 1, 1, '2026-11-28 15:20:00'),
(2, 8, 2, 3, '2026-11-28 15:23:00'),
(3, 7, 1, 1, '2026-11-29 10:35:00'),
(3, 12, 3, 5, '2026-11-29 10:39:00'),
(4, 6, 2, 3, '2026-11-30 09:05:00'),
(5, 4, 1, 1, '2026-11-30 13:18:00'),
(6, 3, 2, 3, '2026-12-01 11:00:00'),
(7, 10, 3, 5, '2026-12-01 18:25:00'),
(8, 9, 1, 1, '2026-12-02 09:30:00'),
(1, 12, 2, 3, '2026-12-02 16:45:00'),
(2, 11, 3, 5, '2026-12-03 08:20:00');

-- -------------------------------------------------------------
-- 4. 数据条数（预期）
-- liu_user：8 | liu_category：8 | liu_product：12
-- liu_favorite：12 | liu_user_behavior：30
-- -------------------------------------------------------------
```

## 各表测试数据条数

| 表名 | 记录数 | 说明 |
| --- | --- | --- |
| liu_user | 8 | 手机号 13800000001 ~ 13800000008，13800000001 为管理员 |
| liu_category | 8 | 数码家电、服饰鞋包、食品生鲜、家居日用、美妆个护、运动户外、图书文具、母婴玩具 |
| liu_product | 12 | 封面 images/product-01.jpg ~ images/product-12.jpg |
| liu_favorite | 12 | 分布在 7 个用户、12 个商品上，无重复用户-商品组合 |
| liu_user_behavior | 30 | 覆盖 8 个用户、12 个商品；type 1/2/3 对应 weight 1/3/5 |

## 可重建步骤

1. 启动 MySQL 8.0.28，确认 `127.0.0.1:3306` 可连接，账号 `root`、密码 `root`，数据库 `liu_fullstack` 已存在。
2. 在项目根目录执行 SQL 文件（Windows cmd 重定向）：
   `"C:\Users\user\mysql-server\mysql-8.0.28-winx64\bin\mysql.exe" -h 127.0.0.1 -u root -proot --default-character-set=utf8mb4 liu_fullstack < "backend\sql\liutingxuan_schema.sql"`
3. 若命令行出现编码或引号问题，改用 PowerShell 管道：
   `Get-Content -Raw -Encoding UTF8 backend\sql\liutingxuan_schema.sql | & "C:\Users\user\mysql-server\mysql-8.0.28-winx64\bin\mysql.exe" -h 127.0.0.1 -u root -proot --default-character-set=utf8mb4 liu_fullstack`
4. 验证各表行数：
   `SELECT 'liu_user', COUNT(*) FROM liu_user UNION ALL SELECT 'liu_category', COUNT(*) FROM liu_category UNION ALL SELECT 'liu_product', COUNT(*) FROM liu_product UNION ALL SELECT 'liu_favorite', COUNT(*) FROM liu_favorite UNION ALL SELECT 'liu_user_behavior', COUNT(*) FROM liu_user_behavior;`
5. 验证密码哈希格式：确认 `liu_password_hash` 均以 `liu_scrypt$` 开头，并可用 Node.js `crypto.scryptSync('123456', saltBuffer, 64)` 复算比对。
6. 重新导出数据库：
   `"C:\Users\user\mysql-server\mysql-8.0.28-winx64\bin\mysqldump.exe" -h 127.0.0.1 -u root -proot --default-character-set=utf8mb4 --single-transaction --set-gtid-purged=OFF --no-tablespaces liu_fullstack > backend\liutingxuan_database_export.sql`

## 2026-12-03 商品与封面一致性修正（追加）

早期测试数据中部分商品标题与 `images/product-xx.jpg` 的内容不一致（如苹果使用运动鞋封面），已按封面图重新对齐标题、分类、卖点与价格。完整语句见 `backend/sql/liutingxuan_schema.sql` 第 5 节，重建数据库时会自动执行，无需单独操作。

## 2026-12-03 仪表盘趋势演示数据修正（追加）

为保证后台“近 7 天新增用户”折线图有数据，将 5–8 号测试用户的 `liu_created_at` 调整至 2026-11-28 至 2026-12-03。语句见 `backend/sql/liutingxuan_schema.sql` 第 6 节，重建数据库时自动执行。