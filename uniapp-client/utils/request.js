/**
 * OboTeaching UniApp 客户端企业级请求封装
 * 包含请求拦截器、响应拦截器、Token 自动注入及统一错误处理
 */

import CONFIG from '../config.js';

// 获取存储的 Token
const getToken = () => uni.getStorageSync(CONFIG.TOKEN_KEY);

// 核心请求封装
export const request = (options = {}) => {
  // 拼接完整的请求 URL
  const url = options.url.startsWith('http') 
    ? options.url 
    : `${CONFIG.API_BASE_URL}${options.url}`;

  // 默认请求头
  const header = {
    'Content-Type': 'application/json',
    ...options.header
  };

  // 自动注入 Authorization Bearer Token
  const token = getToken();
  if (token) {
    header['Authorization'] = `Bearer ${token}`;
  }

  // 返回 Promise 包装的 uni.request
  return new Promise((resolve, reject) => {
    // 请求拦截：在请求发送前可以进行日志记录或加载状态展示
    if (options.showLoading) {
      uni.showLoading({ title: options.loadingText || '加载中...', mask: true });
    }

    uni.request({
      url,
      method: options.method || 'GET',
      data: options.data,
      header,
      timeout: options.timeout || 15000,
      success: (res) => {
        // 响应拦截
        if (options.showLoading) uni.hideLoading();

        const { statusCode, data } = res;

        // HTTP 状态码校验
        if (statusCode >= 200 && statusCode < 300) {
          // 判断业务状态码 (后端统一响应结构：{ code, message, data })
          if (data && data.code === 0) {
            resolve(data.data); // 成功返回核心业务数据
          } else {
            // 业务级错误
            const errorMsg = data ? data.message : '业务错误';
            uni.showToast({
              title: errorMsg || '请求失败',
              icon: 'none',
              duration: 2000
            });
            reject(data);
          }
        } else if (statusCode === 401) {
          // 未登录或 Token 失效
          uni.removeStorageSync(CONFIG.TOKEN_KEY);
          uni.removeStorageSync(CONFIG.ROLE_KEY);
          uni.showToast({
            title: '登录已失效，请重新登录',
            icon: 'none'
          });
          
          // 延迟跳转至登录页
          setTimeout(() => {
            uni.navigateTo({ url: '/pages/login/login' });
          }, 1500);
          
          reject({ code: 401, message: '未授权或登录过期' });
        } else if (statusCode === 403) {
          uni.showToast({ title: '无权操作此接口', icon: 'none' });
          reject({ code: 403, message: '无权限' });
        } else {
          // 其他 HTTP 错误 (500, 404, 400 等)
          const errorMsg = data && data.message ? data.message : `系统错误(${statusCode})`;
          uni.showToast({
            title: errorMsg,
            icon: 'none'
          });
          reject({ code: statusCode, message: errorMsg });
        }
      },
      fail: (err) => {
        if (options.showLoading) uni.hideLoading();
        uni.showToast({
          title: '网络连接失败，请检查网络设置',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
};

// 快捷方法封装
export const http = {
  get: (url, data = {}, options = {}) => request({ url, method: 'GET', data, ...options }),
  post: (url, data = {}, options = {}) => request({ url, method: 'POST', data, ...options }),
  put: (url, data = {}, options = {}) => request({ url, method: 'PUT', data, ...options }),
  patch: (url, data = {}, options = {}) => request({ url, method: 'PATCH', data, ...options }),
  delete: (url, data = {}, options = {}) => request({ url, method: 'DELETE', data, ...options })
};

export default http;
