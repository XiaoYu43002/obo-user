<template>
  <view class="page">
    <view class="hero">
      <text class="logo">OboTeaching</text>
      <text class="slogan">家长端 · 为孩子找到好老师</text>
    </view>

    <view class="card">
      <view class="mode-tabs">
        <text :class="['mode', loginMode === 'sms' ? 'active' : '']" @click="loginMode = 'sms'">验证码登录</text>
        <text :class="['mode', loginMode === 'password' ? 'active' : '']" @click="loginMode = 'password'">密码登录</text>
      </view>

      <view class="field">
        <input class="input" v-model="phone" type="number" maxlength="11" placeholder="手机号" />
      </view>

      <view class="field" v-if="loginMode === 'sms'">
        <input class="input code-input" v-model="code" maxlength="6" placeholder="验证码" />
        <button class="code-btn" :disabled="countdown > 0" @click="sendCode">
          {{ countdown > 0 ? countdown + 's' : '获取验证码' }}
        </button>
      </view>

      <view class="field" v-if="loginMode === 'password'">
        <input class="input" v-model="password" password placeholder="密码" />
      </view>

      <view class="field" v-if="loginMode === 'sms'">
        <input class="input" v-model="inviteCode" placeholder="邀请码（可选）" />
      </view>

      <button class="submit" :loading="loading" @click="handleSubmit">
        {{ loginMode === 'sms' ? '登录 / 注册' : '密码登录' }}
      </button>

      <text class="hint" v-if="debugCode">开发环境验证码：{{ debugCode }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { api } from '../../services/api.js';
import { useUserStore } from '../../store/user.js';

const userStore = useUserStore();
const loginMode = ref('sms');
const phone = ref('');
const code = ref('');
const password = ref('');
const inviteCode = ref('');
const loading = ref(false);
const countdown = ref(0);
const debugCode = ref('');

async function sendCode() {
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    uni.showToast({ title: '请输入正确手机号', icon: 'none' });
    return;
  }
  try {
    const res = await api.sendSmsCode(phone.value, 'register');
    if (res.debugCode) debugCode.value = res.debugCode;
    uni.showToast({ title: '验证码已发送', icon: 'success' });
    countdown.value = 60;
    const timer = setInterval(() => {
      countdown.value -= 1;
      if (countdown.value <= 0) clearInterval(timer);
    }, 1000);
  } catch (e) {
    console.error(e);
  }
}

async function handleSubmit() {
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    uni.showToast({ title: '请输入正确手机号', icon: 'none' });
    return;
  }
  loading.value = true;
  try {
    let data;
    if (loginMode.value === 'sms') {
      if (!code.value) {
        uni.showToast({ title: '请输入验证码', icon: 'none' });
        return;
      }
      data = await api.parentRegister(phone.value, code.value, inviteCode.value);
    } else {
      if (!password.value) {
        uni.showToast({ title: '请输入密码', icon: 'none' });
        return;
      }
      data = await api.parentLogin(phone.value, password.value);
    }
    userStore.loginSuccess(data);
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(160deg, #0284c7 0%, #0ea5e9 40%, #f7f9fc 40%);
  padding: 120rpx 40rpx 40rpx;
}
.hero { margin-bottom: 60rpx; }
.logo { display: block; font-size: 56rpx; font-weight: 800; color: #fff; }
.slogan { display: block; font-size: 26rpx; color: rgba(255, 255, 255, 0.85); margin-top: 12rpx; }
.card { background: #fff; border-radius: 32rpx; padding: 40rpx; box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.08); }
.mode-tabs { display: flex; gap: 20rpx; margin-bottom: 30rpx; }
.mode { flex: 1; text-align: center; padding: 16rpx 0; font-size: 28rpx; color: #64748b; border-radius: 16rpx; background: #f1f5f9; }
.mode.active { background: #0284c7; color: #fff; font-weight: 600; }
.field { display: flex; align-items: center; margin-bottom: 24rpx; gap: 16rpx; }
.input { flex: 1; height: 88rpx; background: #f8fafc; border-radius: 16rpx; padding: 0 24rpx; font-size: 28rpx; }
.code-btn { width: 200rpx; height: 88rpx; line-height: 88rpx; font-size: 24rpx; background: #e0f2fe; color: #0284c7; border: none; border-radius: 16rpx; padding: 0; }
.submit { margin-top: 20rpx; background: #0284c7; color: #fff; border-radius: 16rpx; height: 96rpx; line-height: 96rpx; font-size: 32rpx; font-weight: 600; border: none; }
.hint { display: block; margin-top: 24rpx; font-size: 24rpx; color: #94a3b8; text-align: center; }
</style>
