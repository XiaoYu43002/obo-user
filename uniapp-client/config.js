/**
 * OboTeaching UniApp 客户端全局配置文件
 * 支持通过 USE_MOCK 开关切换“真实后端 API”和“本地 Mock 测试数据”
 */

export const CONFIG = {
  // 是否启用本地 Mock 数据测试 (在无法连接后端或需要离线演示时设置为 true)
  USE_MOCK: false,

  // 真实后端 API Base URL (根据部署文档实际配置，例如本机 Docker 默认是 http://localhost:3010)
  API_BASE_URL: 'http://localhost:3010',

  // 微信小程序/H5/App 统一存储 Token 的 LocalStorage Key
  TOKEN_KEY: 'oboteaching_access_token',
  
  // 统一存储用户角色 (parent | teacher | admin) 的 Key
  ROLE_KEY: 'oboteaching_user_role'
};

export default CONFIG;
