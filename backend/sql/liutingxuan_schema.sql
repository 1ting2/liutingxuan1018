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

-- -------------------------------------------------------------
-- 5. 商品标题/分类与封面图一致性修正（2026-12-03 追加）
-- 说明：早期测试数据中部分商品标题与 images/product-xx.jpg 内容不一致，
--       此处按封面图重新对齐标题、分类、卖点与价格，保证前后台展示真实可信。
-- -------------------------------------------------------------
UPDATE liu_product SET liu_category_id=1, liu_title='轻办公静音无线鼠标', liu_subtitle='2.4G 无线连接 · 静音微动 · 人体工学设计', liu_price=89.00, liu_original_price=129.00, liu_tags='无线鼠标,静音,办公', liu_detail='采用静音微动开关，点击声音低至 30 分贝，适合办公室与图书馆使用。2.4G 无线接收器即插即用，1200DPI 光学引擎定位精准，人体工学弧线贴合掌心，一节电池可用约 12 个月，附赠 Type-C 转接头。' WHERE liu_id=2;
UPDATE liu_product SET liu_category_id=1, liu_title='87 键机械键盘 白光版', liu_subtitle='热插拔轴体 · 白色背光 · 全键无冲', liu_price=199.00, liu_original_price=259.00, liu_tags='机械键盘,87键,白光', liu_detail='87 键紧凑布局，为鼠标预留更大桌面空间。支持热插拔轴体，可自由更换红轴/茶轴；白色背光多档亮度调节，全键无冲设计，游戏与办公输入都稳定跟手，键线分离便于收纳携带。' WHERE liu_id=3;
UPDATE liu_product SET liu_category_id=1, liu_title='5G 全面屏智能手机 256G', liu_subtitle='6.7 英寸高刷屏 · 5000mAh · 一亿像素', liu_price=2699.00, liu_original_price=2999.00, liu_tags='智能手机,5G,256G', liu_detail='6.7 英寸 120Hz 高刷全面屏，滑动与游戏画面更顺滑。5000mAh 大电池搭配 67W 快充，重度使用也能安心一天；一亿像素主摄支持夜景模式，256G 大容量存储照片与视频无需频繁清理。' WHERE liu_id=4;
UPDATE liu_product SET liu_category_id=6, liu_title='轻量缓震跑步鞋', liu_subtitle='透气飞织鞋面 · 回弹中底 · 防滑耐磨', liu_price=259.00, liu_original_price=399.00, liu_tags='跑步鞋,缓震,透气', liu_detail='飞织鞋面轻薄透气，长时间跑步双脚保持干爽。高回弹中底有效缓解落地冲击，橡胶大底纹路加深，湿滑路面也能稳定抓地；单只重量约 230 克，日常通勤与五公里慢跑都适合。' WHERE liu_id=5;
UPDATE liu_product SET liu_category_id=2, liu_title='纯棉宽松圆领短袖 T 恤', liu_subtitle='260g 重磅纯棉 · 不易变形 · 三色可选', liu_price=59.00, liu_original_price=99.00, liu_tags='T恤,纯棉,短袖', liu_detail='选用 260g 重磅精梳棉，手感厚实不透，水洗后不易变形起球。宽松落肩版型修饰身形，领口双针加固久穿不松垮，白色、黑色、藏青三色可选，单穿或内搭都清爽百搭。' WHERE liu_id=6;
UPDATE liu_product SET liu_category_id=2, liu_title='轻量防泼水双肩背包', liu_subtitle='15.6 英寸电脑仓 · 防泼水面料 · 大容量', liu_price=169.00, liu_original_price=239.00, liu_tags='双肩包,防泼水,通勤', liu_detail='高密度防泼水面料，小雨天气也能保护包内物品。独立 15.6 英寸电脑仓带减震夹层，主仓可容纳三天的换洗衣物；肩带与背板加厚透气，长时间通勤背负更轻松，侧袋可放水杯与雨伞。' WHERE liu_id=7;
UPDATE liu_product SET liu_category_id=3, liu_title='云南小粒咖啡豆 500g', liu_subtitle='中度烘焙 · 坚果可可风味 · 新鲜烘焙', liu_price=59.90, liu_original_price=79.00, liu_tags='咖啡豆,中度烘焙,云南', liu_detail='精选云南保山小粒咖啡豆，中度烘焙保留坚果与可可香气，酸度柔和、回甘明显。下单后新鲜烘焙，单向排气阀包装锁住风味，适合手冲、法压壶与意式咖啡机，500g 约可萃取 35 杯。' WHERE liu_id=8;
UPDATE liu_product SET liu_category_id=4, liu_title='北欧简约护眼台灯', liu_subtitle='无频闪 · 三档色温 · 触控调光', liu_price=129.00, liu_original_price=189.00, liu_tags='台灯,护眼,北欧', liu_detail='采用无频闪 LED 光源，通过国家读写台灯照度标准，长时间阅读眼睛不易疲劳。三档色温与无级调光触控切换，暖光适合睡前阅读，冷光适合办公学习；金属灯臂可多角度调节，底座稳固有配重。' WHERE liu_id=9;
UPDATE liu_product SET liu_category_id=4, liu_title='现代简约休闲单椅', liu_subtitle='实木框架 · 高回弹坐垫 · 可拆洗', liu_price=399.00, liu_original_price=599.00, liu_tags='休闲椅,单人沙发,简约', liu_detail='白蜡木实木框架搭配高回弹海绵坐垫，久坐不塌陷。弧形靠背贴合腰背曲线，棉麻面料亲肤透气且可拆洗；整体线条简洁，适合客厅、卧室或阳台阅读角，承重可达 150kg。' WHERE liu_id=10;
UPDATE liu_product SET liu_category_id=2, liu_title='简约石英腕表', liu_subtitle='蓝宝石镜面 · 30 米防水 · 真皮表带', liu_price=299.00, liu_original_price=459.00, liu_tags='手表,石英,简约', liu_detail='蓝宝石玻璃镜面耐磨防刮，日常佩戴不易留下划痕。日本石英机芯走时稳定，30 米生活防水可应对洗手与雨天；头层牛皮表带柔软贴合手腕，表盘直径 38mm，通勤与休闲场合都适合。' WHERE liu_id=11;
UPDATE liu_product SET liu_category_id=5, liu_title='氨基酸温和洁面乳 120g', liu_subtitle='弱酸性配方 · 绵密泡沫 · 敏感肌适用', liu_price=69.00, liu_original_price=99.00, liu_tags='洁面乳,氨基酸,敏感肌', liu_detail='氨基酸表活复配，pH 值接近肌肤天然弱酸性，清洁同时不紧绷。轻轻揉搓即可产生绵密泡沫，带走多余油脂与淡妆残留；不含皂基与酒精，敏感肌早晚使用都温和，120g 可用约三个月。' WHERE liu_id=12;

-- -------------------------------------------------------------
-- 6. 仪表盘“近 7 天新增用户”演示数据修正（2026-12-03 追加）
-- 说明：原测试用户注册时间集中在 11 月初，导致统计趋势为空；
--       将其中 4 个用户调整到最近 7 天内，便于展示折线图。
-- -------------------------------------------------------------
UPDATE liu_user SET liu_created_at='2026-11-28 10:15:00' WHERE liu_id=5;
UPDATE liu_user SET liu_created_at='2026-11-30 14:20:00' WHERE liu_id=6;
UPDATE liu_user SET liu_created_at='2026-12-02 09:40:00' WHERE liu_id=7;
UPDATE liu_user SET liu_created_at='2026-12-03 11:05:00' WHERE liu_id=8;