/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：健康检查接口控制器
 */
exports.liu_getHealth = (liu_req, liu_res) => {
  liu_res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      liu_service: 'liu-backend',
      liu_port: Number(process.env.PORT) || 9325,
      liu_time: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
    }
  });
};