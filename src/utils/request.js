/**
 * OboTeaching UniApp 请求封装
 */
import CONFIG from '../config.js';

const getToken = () => uni.getStorageSync(CONFIG.TOKEN_KEY);

export const request = (options = {}) => {
  const url = options.url.startsWith('http')
    ? options.url
    : `${CONFIG.API_BASE_URL}${options.url}`;

  const header = {
    'Content-Type': 'application/json',
    ...options.header,
  };

  const token = getToken();
  if (token) {
    header.Authorization = `Bearer ${token}`;
  }

  return new Promise((resolve, reject) => {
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
        if (options.showLoading) uni.hideLoading();
        const { statusCode, data } = res;

        if (statusCode >= 200 && statusCode < 300) {
          if (data && data.code === 0) {
            resolve(data.data);
          } else {
            const errorMsg = data?.message || '请求失败';
            if (options.silent !== true) {
              uni.showToast({ title: errorMsg, icon: 'none', duration: 2500 });
            }
            reject(data);
          }
        } else if (statusCode === 401) {
          uni.removeStorageSync(CONFIG.TOKEN_KEY);
          uni.removeStorageSync(CONFIG.ROLE_KEY);
          uni.showToast({ title: '登录已失效，请重新登录', icon: 'none' });
          setTimeout(() => {
            uni.reLaunch({ url: '/pages/login/login' });
          }, 1500);
          reject({ code: 401, message: '未授权' });
        } else {
          const errorMsg = data?.message || `系统错误(${statusCode})`;
          if (options.silent !== true) {
            uni.showToast({ title: errorMsg, icon: 'none' });
          }
          reject({ code: statusCode, message: errorMsg });
        }
      },
      fail: (err) => {
        if (options.showLoading) uni.hideLoading();
        if (options.silent !== true) {
          uni.showToast({ title: '网络连接失败', icon: 'none' });
        }
        reject(err);
      },
    });
  });
};

export const http = {
  get: (url, data = {}, options = {}) => request({ url, method: 'GET', data, ...options }),
  post: (url, data = {}, options = {}) => request({ url, method: 'POST', data, ...options }),
  put: (url, data = {}, options = {}) => request({ url, method: 'PUT', data, ...options }),
  patch: (url, data = {}, options = {}) => request({ url, method: 'PATCH', data, ...options }),
  delete: (url, data = {}, options = {}) => request({ url, method: 'DELETE', data, ...options }),
};

export default http;
