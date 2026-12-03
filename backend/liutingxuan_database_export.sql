-- MySQL dump 10.13  Distrib 8.0.28, for Win64 (x86_64)
--
-- Host: localhost    Database: liu_fullstack
-- ------------------------------------------------------
-- Server version	8.0.28

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `liu_category`
--

DROP TABLE IF EXISTS `liu_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `liu_category` (
  `liu_id` int NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  `liu_name` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '分类名称',
  `liu_icon` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'remixicon 类名',
  `liu_sort` int DEFAULT '0' COMMENT '排序值',
  `liu_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`liu_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `liu_category`
--

LOCK TABLES `liu_category` WRITE;
/*!40000 ALTER TABLE `liu_category` DISABLE KEYS */;
INSERT INTO `liu_category` VALUES (1,'数码家电','ri-smartphone-line',1,'2026-11-01 09:00:00'),(2,'服饰鞋包','ri-shirt-line',2,'2026-11-01 09:00:00'),(3,'食品生鲜','ri-apple-line',3,'2026-11-01 09:00:00'),(4,'家居日用','ri-home-4-line',4,'2026-11-01 09:00:00'),(5,'美妆个护','ri-magic-line',5,'2026-11-01 09:00:00'),(6,'运动户外','ri-basketball-line',6,'2026-11-01 09:00:00'),(7,'图书文具','ri-book-open-line',7,'2026-11-01 09:00:00'),(8,'母婴玩具','ri-bear-smile-line',8,'2026-11-01 09:00:00');
/*!40000 ALTER TABLE `liu_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `liu_favorite`
--

DROP TABLE IF EXISTS `liu_favorite`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `liu_favorite` (
  `liu_id` int NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  `liu_user_id` int NOT NULL COMMENT '用户ID',
  `liu_product_id` int NOT NULL COMMENT '商品ID',
  `liu_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (`liu_id`),
  UNIQUE KEY `uk_liu_favorite_user_product` (`liu_user_id`,`liu_product_id`),
  KEY `idx_liu_favorite_product` (`liu_product_id`),
  CONSTRAINT `fk_liu_favorite_product` FOREIGN KEY (`liu_product_id`) REFERENCES `liu_product` (`liu_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_liu_favorite_user` FOREIGN KEY (`liu_user_id`) REFERENCES `liu_user` (`liu_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='收藏表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `liu_favorite`
--

LOCK TABLES `liu_favorite` WRITE;
/*!40000 ALTER TABLE `liu_favorite` DISABLE KEYS */;
INSERT INTO `liu_favorite` VALUES (1,2,1,'2026-11-20 10:02:00'),(2,2,3,'2026-11-20 10:04:00'),(3,3,2,'2026-11-21 09:16:00'),(4,3,10,'2026-11-21 09:19:00'),(5,4,5,'2026-11-22 11:23:00'),(6,4,7,'2026-11-22 11:31:00'),(7,5,9,'2026-11-23 14:06:00'),(8,5,12,'2026-11-23 14:13:00'),(9,6,4,'2026-11-24 16:31:00'),(10,6,6,'2026-11-24 16:34:00'),(11,7,8,'2026-11-25 19:41:00'),(12,8,11,'2026-11-26 08:51:00');
/*!40000 ALTER TABLE `liu_favorite` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `liu_product`
--

DROP TABLE IF EXISTS `liu_product`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `liu_product` (
  `liu_id` int NOT NULL AUTO_INCREMENT COMMENT '商品主键',
  `liu_category_id` int NOT NULL COMMENT '分类ID',
  `liu_title` varchar(120) COLLATE utf8mb4_general_ci NOT NULL COMMENT '商品标题',
  `liu_subtitle` varchar(200) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '副标题',
  `liu_price` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '售价',
  `liu_original_price` decimal(10,2) DEFAULT NULL COMMENT '原价',
  `liu_cover` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '封面图',
  `liu_images` text COLLATE utf8mb4_general_ci COMMENT '轮播图，英文逗号分隔',
  `liu_detail` text COLLATE utf8mb4_general_ci COMMENT '商品详情',
  `liu_sales` int DEFAULT '0' COMMENT '销量',
  `liu_stock` int DEFAULT '999' COMMENT '库存',
  `liu_tags` varchar(200) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '标签，英文逗号分隔',
  `liu_status` tinyint DEFAULT '1' COMMENT '状态：1上架 0下架',
  `liu_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`liu_id`),
  KEY `idx_liu_product_category` (`liu_category_id`),
  KEY `idx_liu_product_status` (`liu_status`),
  CONSTRAINT `fk_liu_product_category` FOREIGN KEY (`liu_category_id`) REFERENCES `liu_category` (`liu_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `liu_product`
--

LOCK TABLES `liu_product` WRITE;
/*!40000 ALTER TABLE `liu_product` DISABLE KEYS */;
INSERT INTO `liu_product` VALUES (1,1,'智能降噪蓝牙耳机 Pro','主动降噪 长续航 蓝牙5.3',299.00,499.00,'images/product-01.jpg','images/product-01.jpg,images/product-01.jpg','采用新一代主动降噪芯片，可有效屏蔽通勤与办公环境中的低频噪声；双麦克风通话降噪让语音清晰自然。单次续航可达 8 小时，配合充电盒总续航 32 小时，支持快充与蓝牙 5.3 稳定连接，轻巧入耳佩戴舒适。',1280,500,'蓝牙耳机,主动降噪,长续航',1,'2026-11-05 09:12:00'),(2,1,'轻办公静音无线鼠标','2.4G 无线连接 · 静音微动 · 人体工学设计',89.00,129.00,'images/product-02.jpg','images/product-02.jpg,images/product-02.jpg','采用静音微动开关，点击声音低至 30 分贝，适合办公室与图书馆使用。2.4G 无线接收器即插即用，1200DPI 光学引擎定位精准，人体工学弧线贴合掌心，一节电池可用约 12 个月，附赠 Type-C 转接头。',3560,999,'无线鼠标,静音,办公',1,'2026-11-08 14:20:00'),(3,1,'87 键机械键盘 白光版','热插拔轴体 · 白色背光 · 全键无冲',199.00,259.00,'images/product-03.jpg','images/product-03.jpg,images/product-03.jpg','87 键紧凑布局，为鼠标预留更大桌面空间。支持热插拔轴体，可自由更换红轴/茶轴；白色背光多档亮度调节，全键无冲设计，游戏与办公输入都稳定跟手，键线分离便于收纳携带。',2140,800,'机械键盘,87键,白光',1,'2026-11-10 11:05:00'),(4,1,'5G 全面屏智能手机 256G','6.7 英寸高刷屏 · 5000mAh · 一亿像素',2699.00,2999.00,'images/product-04.jpg','images/product-04.jpg,images/product-04.jpg','6.7 英寸 120Hz 高刷全面屏，滑动与游戏画面更顺滑。5000mAh 大电池搭配 67W 快充，重度使用也能安心一天；一亿像素主摄支持夜景模式，256G 大容量存储照片与视频无需频繁清理。',960,420,'智能手机,5G,256G',1,'2026-11-13 16:40:00'),(5,6,'轻量缓震跑步鞋','透气飞织鞋面 · 回弹中底 · 防滑耐磨',259.00,399.00,'images/product-05.jpg','images/product-05.jpg,images/product-05.jpg','飞织鞋面轻薄透气，长时间跑步双脚保持干爽。高回弹中底有效缓解落地冲击，橡胶大底纹路加深，湿滑路面也能稳定抓地；单只重量约 230 克，日常通勤与五公里慢跑都适合。',5820,1200,'跑步鞋,缓震,透气',1,'2026-11-16 08:30:00'),(6,2,'纯棉宽松圆领短袖 T 恤','260g 重磅纯棉 · 不易变形 · 三色可选',59.00,99.00,'images/product-06.jpg','images/product-06.jpg,images/product-06.jpg','选用 260g 重磅精梳棉，手感厚实不透，水洗后不易变形起球。宽松落肩版型修饰身形，领口双针加固久穿不松垮，白色、黑色、藏青三色可选，单穿或内搭都清爽百搭。',1860,600,'T恤,纯棉,短袖',1,'2026-11-18 15:10:00'),(7,2,'轻量防泼水双肩背包','15.6 英寸电脑仓 · 防泼水面料 · 大容量',169.00,239.00,'images/product-07.jpg','images/product-07.jpg,images/product-07.jpg','高密度防泼水面料，小雨天气也能保护包内物品。独立 15.6 英寸电脑仓带减震夹层，主仓可容纳三天的换洗衣物；肩带与背板加厚透气，长时间通勤背负更轻松，侧袋可放水杯与雨伞。',3240,1500,'双肩包,防泼水,通勤',1,'2026-11-21 10:25:00'),(8,3,'云南小粒咖啡豆 500g','中度烘焙 · 坚果可可风味 · 新鲜烘焙',59.90,79.00,'images/product-08.jpg','images/product-08.jpg,images/product-08.jpg','精选云南保山小粒咖啡豆，中度烘焙保留坚果与可可香气，酸度柔和、回甘明显。下单后新鲜烘焙，单向排气阀包装锁住风味，适合手冲、法压壶与意式咖啡机，500g 约可萃取 35 杯。',1420,900,'咖啡豆,中度烘焙,云南',1,'2026-11-23 17:05:00'),(9,4,'北欧简约护眼台灯','无频闪 · 三档色温 · 触控调光',129.00,189.00,'images/product-09.jpg','images/product-09.jpg,images/product-09.jpg','采用无频闪 LED 光源，通过国家读写台灯照度标准，长时间阅读眼睛不易疲劳。三档色温与无级调光触控切换，暖光适合睡前阅读，冷光适合办公学习；金属灯臂可多角度调节，底座稳固有配重。',2760,700,'台灯,护眼,北欧',1,'2026-11-25 13:45:00'),(10,4,'现代简约休闲单椅','实木框架 · 高回弹坐垫 · 可拆洗',399.00,599.00,'images/product-10.jpg','images/product-10.jpg,images/product-10.jpg','白蜡木实木框架搭配高回弹海绵坐垫，久坐不塌陷。弧形靠背贴合腰背曲线，棉麻面料亲肤透气且可拆洗；整体线条简洁，适合客厅、卧室或阳台阅读角，承重可达 150kg。',1180,360,'休闲椅,单人沙发,简约',1,'2026-11-28 09:55:00'),(11,2,'简约石英腕表','蓝宝石镜面 · 30 米防水 · 真皮表带',299.00,459.00,'images/product-11.jpg','images/product-11.jpg,images/product-11.jpg','蓝宝石玻璃镜面耐磨防刮，日常佩戴不易留下划痕。日本石英机芯走时稳定，30 米生活防水可应对洗手与雨天；头层牛皮表带柔软贴合手腕，表盘直径 38mm，通勤与休闲场合都适合。',4380,2000,'手表,石英,简约',1,'2026-11-30 18:15:00'),(12,5,'氨基酸温和洁面乳 120g','弱酸性配方 · 绵密泡沫 · 敏感肌适用',69.00,99.00,'images/product-12.jpg','images/product-12.jpg,images/product-12.jpg','氨基酸表活复配，pH 值接近肌肤天然弱酸性，清洁同时不紧绷。轻轻揉搓即可产生绵密泡沫，带走多余油脂与淡妆残留；不含皂基与酒精，敏感肌早晚使用都温和，120g 可用约三个月。',890,650,'洁面乳,氨基酸,敏感肌',1,'2026-12-02 10:05:00');
/*!40000 ALTER TABLE `liu_product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `liu_user`
--

DROP TABLE IF EXISTS `liu_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `liu_user` (
  `liu_id` int NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `liu_phone` varchar(20) COLLATE utf8mb4_general_ci NOT NULL COMMENT '手机号',
  `liu_nickname` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '昵称',
  `liu_password_hash` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT '密码哈希',
  `liu_avatar` varchar(255) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '头像地址',
  `liu_is_admin` tinyint DEFAULT '0' COMMENT '是否管理员：0否 1是',
  `liu_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`liu_id`),
  UNIQUE KEY `uk_liu_user_phone` (`liu_phone`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `liu_user`
--

LOCK TABLES `liu_user` WRITE;
/*!40000 ALTER TABLE `liu_user` DISABLE KEYS */;
INSERT INTO `liu_user` VALUES (1,'13800000001','测试用户1','liu_scrypt$11093cd9e3b31b47bfd4944bb0eaee9f$6275ee0b8c2a469682f9b091928988588e7762f7c6cc97a0d78880abca5a4637b8ca0d0b6f95cb3bede100478f9d22264c188e6c25f55faf826d9e4be8fb6d4a','',1,'2026-11-01 09:00:00'),(2,'13800000002','测试用户2','liu_scrypt$f0a5c7c540f4b7a47e7f1b6656f64eec$204a6efda422488e20a756eed1744a27562df235b2f6a780afafabd73cd16dcdf13e5ddec3a74ab9ed5ffdd649ad49494833556d8aeb794d76c5a757f121bae9','',0,'2026-11-01 10:10:00'),(3,'13800000003','测试用户3','liu_scrypt$87422bec009ad8f1650f19a16c913662$7b0633f4b5e8c7a833e15ae940fe42b27e5a171a44708aac062edd1051e95b067a780bcd69e46c98a9570c3d5b4d6ef18af05007bc430e13b74198780793d9f3','',0,'2026-11-02 11:20:00'),(4,'13800000004','测试用户4','liu_scrypt$493cebad9551be93881962fc56ad9144$b931ff4abbf5762416e95fff049bcc3249cde64b4ff72e9370536075a91f42810e0b3ccf9221c987b73c49e9e7d3ddcbe1184bc7b2b9d50dabeece8e4e606d16','',0,'2026-11-03 12:30:00'),(5,'13800000005','测试用户5','liu_scrypt$4ebce695ee6b6dfecdf997b7d1d89686$823ed0ea59f934110da25f90c0f403da1880df41824a89cbc3804f83586dc2c67ce23ff3477e1aa4051e315274798ca3d91f79ca3b73f678c91cb0cfdbbd15f7','',0,'2026-11-28 10:15:00'),(6,'13800000006','测试用户6','liu_scrypt$c6de2e93981ddb9b13b79e07f6db9956$55d89db2ec6b33946bf9a7b53bc26275b7ee152025ce2a01f01e496c78d0e50da67483af8cd3064bbff4091ea6f0d749a5887e860dcd6aa6c5c2b0ceeb66e681','',0,'2026-11-30 14:20:00'),(7,'13800000007','测试用户7','liu_scrypt$9783f27068812c1f95323cd96a56483c$b9eb5a694bd3f953f6bc5abb6a5d23163d4e776f468b8d0007a4b26315a960fda6fb4fc62820506e6346350d06dfc075052cd81a94166ed0e33e4a4f37fe6ad4','',0,'2026-12-02 09:40:00'),(8,'13800000008','测试用户8','liu_scrypt$96a1d492c10484d189ae0d8059f22901$87e1049e8d34d2bda7430018415800b9330d0eb472de9e86a97e99c7f1217277c0bfb9c16b6bfd0124a7b1dd447f8b0133723cd867a360bd99229e2aa5105d6f','',0,'2026-12-03 11:05:00');
/*!40000 ALTER TABLE `liu_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `liu_user_behavior`
--

DROP TABLE IF EXISTS `liu_user_behavior`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `liu_user_behavior` (
  `liu_id` int NOT NULL AUTO_INCREMENT COMMENT '行为主键',
  `liu_user_id` int NOT NULL COMMENT '用户ID',
  `liu_product_id` int NOT NULL COMMENT '商品ID',
  `liu_behavior_type` tinyint NOT NULL COMMENT '行为类型：1浏览 2收藏 3加购',
  `liu_weight` int NOT NULL COMMENT '行为权重：1/3/5',
  `liu_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '行为时间',
  PRIMARY KEY (`liu_id`),
  KEY `idx_liu_behavior_user` (`liu_user_id`),
  KEY `idx_liu_behavior_product` (`liu_product_id`),
  KEY `idx_liu_behavior_type` (`liu_behavior_type`),
  CONSTRAINT `fk_liu_behavior_product` FOREIGN KEY (`liu_product_id`) REFERENCES `liu_product` (`liu_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_liu_behavior_user` FOREIGN KEY (`liu_user_id`) REFERENCES `liu_user` (`liu_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户行为表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `liu_user_behavior`
--

LOCK TABLES `liu_user_behavior` WRITE;
/*!40000 ALTER TABLE `liu_user_behavior` DISABLE KEYS */;
INSERT INTO `liu_user_behavior` VALUES (1,2,1,1,1,'2026-11-20 10:01:00'),(2,2,3,2,3,'2026-11-20 10:03:00'),(3,3,2,1,1,'2026-11-21 09:15:00'),(4,3,10,3,5,'2026-11-21 09:18:00'),(5,4,5,1,1,'2026-11-22 11:22:00'),(6,4,5,3,5,'2026-11-22 11:25:00'),(7,4,7,2,3,'2026-11-22 11:30:00'),(8,5,9,1,1,'2026-11-23 14:05:00'),(9,5,9,3,5,'2026-11-23 14:08:00'),(10,5,12,2,3,'2026-11-23 14:12:00'),(11,6,4,1,1,'2026-11-24 16:30:00'),(12,6,6,2,3,'2026-11-24 16:33:00'),(13,6,10,3,5,'2026-11-24 16:38:00'),(14,7,8,1,1,'2026-11-25 19:40:00'),(15,7,8,3,5,'2026-11-25 19:44:00'),(16,8,11,1,1,'2026-11-26 08:50:00'),(17,8,11,2,3,'2026-11-26 08:53:00'),(18,1,1,1,1,'2026-11-27 12:10:00'),(19,1,2,3,5,'2026-11-27 12:15:00'),(20,2,5,1,1,'2026-11-28 15:20:00'),(21,2,8,2,3,'2026-11-28 15:23:00'),(22,3,7,1,1,'2026-11-29 10:35:00'),(23,3,12,3,5,'2026-11-29 10:39:00'),(24,4,6,2,3,'2026-11-30 09:05:00'),(25,5,4,1,1,'2026-11-30 13:18:00'),(26,6,3,2,3,'2026-12-01 11:00:00'),(27,7,10,3,5,'2026-12-01 18:25:00'),(28,8,9,1,1,'2026-12-02 09:30:00'),(29,1,12,2,3,'2026-12-02 16:45:00'),(30,2,11,3,5,'2026-12-03 08:20:00');
/*!40000 ALTER TABLE `liu_user_behavior` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-03 19:34:37
