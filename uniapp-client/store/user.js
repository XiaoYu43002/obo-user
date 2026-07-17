/**
 * Pinia 状态管理器 - 用户认证与资料管理
 * 支持多角色（家长/教师）无缝切换与本地缓存状态同步
 */

import CONFIG from '../config.js';
import { api } from '../services/api.js';

// 获取 Pinia Store
export const useUserStore = () => {
  // 由于有些 HBuilderX 版本或打包配置中 Pinia 需要显式引入，此处采用标准的响应式对象存储方案或配合 Pinia 实现
  // 我们在此实现一个企业级通用的基础 store 类，以支持标准的 Pinia 写法以及普通响应式封装
  
  // 核心状态数据初始化
  const state = {
    token: uni.getStorageSync(CONFIG.TOKEN_KEY) || '',
    role: uni.getStorageSync(CONFIG.ROLE_KEY) || 'parent', // 当前角色: parent | teacher
    userInfo: null,
    loading: false
  };

  const actions = {
    // 设置 Token
    setToken(token) {
      state.token = token;
      uni.setStorageSync(CONFIG.TOKEN_KEY, token);
    },

    // 设置角色
    setRole(role) {
      state.role = role;
      uni.setStorageSync(CONFIG.ROLE_KEY, role);
    },

    // 登录成功处理
    loginSuccess(data, role) {
      this.setToken(data.accessToken);
      this.setRole(role || data.role);
      uni.showToast({ title: '登录成功', icon: 'success' });
      
      // 根据角色重定向
      setTimeout(() => {
        if (state.role === 'teacher') {
          uni.reLaunch({ url: '/pages/teacher-home/teacher-home' });
        } else {
          uni.reLaunch({ url: '/pages/index/index' });
        }
      }, 1000);
    },

    // 获取当前个人资料
    async fetchProfile() {
      state.loading = true;
      try {
        let profile;
        if (state.role === 'teacher') {
          profile = await api.getTeacherProfile();
        } else {
          profile = await api.getParentProfile();
        }
        state.userInfo = profile;
        return profile;
      } catch (err) {
        console.error('获取资料失败', err);
      } finally {
        state.loading = false;
      }
    },

    // 退出登录
    logout() {
      state.token = '';
      state.userInfo = null;
      uni.removeStorageSync(CONFIG.TOKEN_KEY);
      uni.removeStorageSync(CONFIG.ROLE_KEY);
      uni.showToast({ title: '已安全退出', icon: 'none' });
      
      setTimeout(() => {
        uni.reLaunch({ url: '/pages/login/login' });
      }, 1000);
    }
  };

  return {
    state,
    ...actions
  };
};

export default useUserStore;
