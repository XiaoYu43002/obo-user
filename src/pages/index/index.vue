<template>
  <view class="container">
    <view class="header">
      <view class="welcome-box">
        <image class="avatar" :src="avatarUrl" mode="aspectFill"></image>
        <view class="welcome-text">
          <text class="title">{{ displayName }}</text>
          <text class="subtitle">今天想为孩子安排哪门课程？</text>
        </view>
      </view>
      <view class="header-actions">
        <view class="icon-btn" @click="goNotifications">
          <text class="icon-text">🔔</text>
          <view class="badge" v-if="hasUnread"></view>
        </view>
        <view class="cs-btn" @click="contactCS">客服</view>
      </view>
    </view>

    <view class="nav-grid">
      <view class="nav-item" @click="goNearby('math')">
        <view class="icon-wrap math-bg"><text class="nav-emoji">🧮</text></view>
        <text class="nav-label">找数学老师</text>
      </view>
      <view class="nav-item" @click="goNearby('english')">
        <view class="icon-wrap english-bg"><text class="nav-emoji">🔤</text></view>
        <text class="nav-label">找英语老师</text>
      </view>
      <view class="nav-item" @click="goBookings">
        <view class="icon-wrap booking-bg"><text class="nav-emoji">📅</text></view>
        <text class="nav-label">约课记录</text>
      </view>
      <view class="nav-item" @click="goWallet">
        <view class="icon-wrap wallet-bg"><text class="nav-emoji">👛</text></view>
        <text class="nav-label">我的钱包</text>
      </view>
    </view>

    <view class="section-title">
      <text class="main-title">附近优选名师</text>
      <text class="sub-link" @click="goNearby()">查看全部</text>
    </view>

    <view class="teacher-list" v-if="nearbyTeachers.length">
      <view v-for="teacher in nearbyTeachers" :key="teacher.id" class="list-item" @click="goDetail(teacher.id)">
        <image class="list-avatar" :src="resolveImageUrl(teacher.avatarUrl)" mode="aspectFill"></image>
        <view class="list-details">
          <view class="details-top">
            <text class="name">{{ teacher.realName }}</text>
            <text class="rating" v-if="teacher.averageRating">★ {{ teacher.averageRating }}</text>
            <text class="distance">{{ formatDistance(teacher.distance) }}</text>
          </view>
          <view class="mode-row">
            <text class="mode-badge" v-if="teacher.supportsOnline">线上</text>
            <text class="mode-badge offline" v-if="teacher.supportsOffline">线下</text>
          </view>
        </view>
      </view>
    </view>
    <view class="empty" v-else>
      <text>暂无附近教师，请稍后再试或扩大搜索范围</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { api } from '../../services/api.js';
import { useUserStore } from '../../store/user.js';
import { resolveImageUrl, formatDistance, getLocation, distanceKm } from '../../utils/helpers.js';

const userStore = useUserStore();
const nearbyTeachers = ref([]);
const hasUnread = ref(false);

const displayName = computed(() => userStore.state.userInfo?.nickname || userStore.state.userInfo?.phone || '家长');
const avatarUrl = computed(() =>
  resolveImageUrl(userStore.state.userInfo?.avatarUrl) || '/static/default-avatar.png'
);

async function enrichTeachers(list, lng, lat) {
  const enriched = await Promise.all(
    list.map(async (t) => {
      const dist = distanceKm(lat, lng, parseFloat(t.lat), parseFloat(t.lng));
      let averageRating = null;
      try {
        const reviews = await api.getTeacherReviews(t.id);
        averageRating = reviews.averageRating;
      } catch (_) {}
      return { ...t, distance: dist, averageRating };
    })
  );
  return enriched.sort((a, b) => (a.distance ?? 999) - (b.distance ?? 999));
}

async function loadData() {
  if (!userStore.isLoggedIn()) {
    uni.reLaunch({ url: '/pages/login/login' });
    return;
  }
  await userStore.fetchProfile();
  const { lng, lat } = await getLocation();
  try {
    const list = await api.searchNearbyTeachers(lng, lat, 10);
    nearbyTeachers.value = await enrichTeachers(list, lng, lat);
  } catch (e) {
    console.error(e);
  }
  try {
    const notifications = await api.getNotifications();
    hasUnread.value = notifications.some((n) => !n.isRead);
  } catch (_) {}
}

const goNearby = (subj = '') => uni.switchTab({ url: `/pages/nearby/nearby?subject=${subj}` });
const goDetail = (id) => uni.navigateTo({ url: `/pages/teacher-detail/teacher-detail?id=${id}` });
const goBookings = () => uni.switchTab({ url: '/pages/bookings/bookings' });
const goWallet = () => uni.navigateTo({ url: '/pages/wallet/wallet' });
const goNotifications = () => uni.navigateTo({ url: '/pages/notifications/notifications' });
const contactCS = () => uni.navigateTo({ url: '/pages/chat/chat?partnerId=999&name=平台客服' });

onMounted(loadData);
onShow(loadData);
</script>

<style scoped>
.container { padding: 30rpx; min-height: 100vh; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40rpx; padding-top: 60rpx; }
.welcome-box { display: flex; align-items: center; }
.avatar { width: 90rpx; height: 90rpx; border-radius: 45rpx; margin-right: 20rpx; background: #e2e8f0; }
.title { font-size: 32rpx; font-weight: bold; color: #1e293b; display: block; }
.subtitle { font-size: 24rpx; color: #64748b; }
.header-actions { display: flex; gap: 16rpx; align-items: center; }
.icon-btn { position: relative; padding: 12rpx; }
.badge { position: absolute; top: 8rpx; right: 8rpx; width: 12rpx; height: 12rpx; background: #ef4444; border-radius: 50%; }
.cs-btn { font-size: 24rpx; color: #0284c7; background: #e0f2fe; padding: 10rpx 20rpx; border-radius: 20rpx; }
.nav-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20rpx; margin-bottom: 40rpx; }
.nav-item { display: flex; flex-direction: column; align-items: center; }
.icon-wrap { width: 100rpx; height: 100rpx; border-radius: 30rpx; display: flex; align-items: center; justify-content: center; margin-bottom: 12rpx; }
.math-bg { background: #e0f2fe; }
.english-bg { background: #dcfce7; }
.booking-bg { background: #fee2e2; }
.wallet-bg { background: #fef3c7; }
.nav-emoji { font-size: 40rpx; }
.nav-label { font-size: 22rpx; color: #334155; }
.section-title { display: flex; justify-content: space-between; margin-bottom: 20rpx; }
.main-title { font-size: 32rpx; font-weight: bold; }
.sub-link { font-size: 24rpx; color: #0284c7; }
.teacher-list { display: flex; flex-direction: column; gap: 20rpx; }
.list-item { background: #fff; padding: 24rpx; border-radius: 20rpx; display: flex; }
.list-avatar { width: 120rpx; height: 120rpx; border-radius: 16rpx; margin-right: 20rpx; background: #e2e8f0; }
.list-details { flex: 1; }
.details-top { display: flex; align-items: center; gap: 12rpx; }
.name { font-size: 28rpx; font-weight: bold; flex: 1; }
.rating { font-size: 22rpx; color: #f59e0b; }
.distance { font-size: 22rpx; color: #94a3b8; }
.mode-row { display: flex; gap: 8rpx; margin-top: 8rpx; }
.mode-badge { font-size: 20rpx; color: #10b981; background: #ecfdf5; padding: 4rpx 12rpx; border-radius: 6rpx; }
.mode-badge.offline { color: #8b5cf6; background: #f5f3ff; }
.empty { text-align: center; padding: 80rpx 0; color: #94a3b8; font-size: 26rpx; }
</style>
