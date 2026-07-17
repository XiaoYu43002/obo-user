<template>
  <view class="page">
    <view class="profile-card" v-if="profile">
      <image class="avatar" :src="resolveImageUrl(profile.avatarUrl)" mode="aspectFill"></image>
      <view class="info">
        <text class="name">{{ profile.nickname || profile.phone }}</text>
        <text class="phone">{{ profile.phone }}</text>
        <text class="invite" v-if="profile.inviteCode">邀请码：{{ profile.inviteCode }}</text>
      </view>
    </view>

    <view class="menu">
      <view class="menu-item" @click="goWallet">我的钱包</view>
      <view class="menu-item" @click="goAddresses">地址管理</view>
      <view class="menu-item" @click="goNotifications">消息通知</view>
      <view class="menu-item danger" @click="logout">退出登录</view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { useUserStore } from '../../store/user.js';
import { resolveImageUrl } from '../../utils/helpers.js';

const userStore = useUserStore();
const profile = ref(null);

async function load() {
  if (!userStore.isLoggedIn()) {
    uni.reLaunch({ url: '/pages/login/login' });
    return;
  }
  profile.value = await userStore.fetchProfile();
}

function goWallet() {
  uni.navigateTo({ url: '/pages/wallet/wallet' });
}
function goAddresses() {
  uni.navigateTo({ url: '/pages/addresses/addresses' });
}
function goNotifications() {
  uni.navigateTo({ url: '/pages/notifications/notifications' });
}
function logout() {
  userStore.logout();
}

onMounted(load);
onShow(load);
</script>

<style scoped>
.page { padding: 24rpx; }
.profile-card { display: flex; background: #fff; border-radius: 20rpx; padding: 32rpx; margin-bottom: 24rpx; }
.avatar { width: 120rpx; height: 120rpx; border-radius: 60rpx; margin-right: 24rpx; background: #e2e8f0; }
.name { font-size: 34rpx; font-weight: bold; display: block; }
.phone, .invite { font-size: 26rpx; color: #64748b; display: block; margin-top: 8rpx; }
.menu { background: #fff; border-radius: 20rpx; overflow: hidden; }
.menu-item { padding: 32rpx; border-bottom: 1rpx solid #f1f5f9; font-size: 30rpx; }
.menu-item.danger { color: #ef4444; border-bottom: none; }
</style>
