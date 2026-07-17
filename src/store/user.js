/**
 * 家长端用户状态管理
 */
import CONFIG from '../config.js';
import { api } from '../services/api.js';

export const useUserStore = () => {
  const state = {
    token: uni.getStorageSync(CONFIG.TOKEN_KEY) || '',
    userInfo: null,
    loading: false,
  };

  const actions = {
    setToken(token) {
      state.token = token;
      uni.setStorageSync(CONFIG.TOKEN_KEY, token);
    },

    loginSuccess(data) {
      this.setToken(data.accessToken);
      uni.setStorageSync(CONFIG.ROLE_KEY, 'parent');
      uni.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(() => {
        uni.reLaunch({ url: '/pages/index/index' });
      }, 800);
    },

    async fetchProfile() {
      if (!state.token) return null;
      state.loading = true;
      try {
        const profile = await api.getParentProfile();
        state.userInfo = profile;
        return profile;
      } catch (err) {
        console.error('获取资料失败', err);
        return null;
      } finally {
        state.loading = false;
      }
    },

    logout() {
      state.token = '';
      state.userInfo = null;
      uni.removeStorageSync(CONFIG.TOKEN_KEY);
      uni.removeStorageSync(CONFIG.ROLE_KEY);
      uni.reLaunch({ url: '/pages/login/login' });
    },

    isLoggedIn() {
      return !!state.token;
    },
  };

  return { state, ...actions };
};

export default useUserStore;
