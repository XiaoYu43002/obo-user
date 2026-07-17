/**
 * OboTeaching 家长端 UniApp 配置
 */

export const CONFIG = {
  // 对接真实后端时设为 false
  USE_MOCK: false,

  // 后端 API 地址（本地 Docker 默认 3010）
  API_BASE_URL: 'http://localhost:3010',

  TOKEN_KEY: 'oboteaching_access_token',
  ROLE_KEY: 'oboteaching_user_role',

  // 默认搜索坐标（深圳南山，无定位权限时使用）
  DEFAULT_LNG: 113.934,
  DEFAULT_LAT: 22.539,
};

export default CONFIG;
