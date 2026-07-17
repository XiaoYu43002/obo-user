<template>
  <view class="container">
    <!-- 头部导航 & 迎宾语 -->
    <view class="header">
      <view class="welcome-box">
        <image class="avatar" src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80" mode="aspectFill"></image>
        <view class="welcome-text">
          <text class="title">学粉s000000000</text>
          <text class="subtitle">今天想为孩子安排哪门课程？</text>
        </view>
      </view>
      <!-- 顶部右上角 联系客服 -->
      <view class="customer-service-btn" @click="contactCustomerService">
        <uni-icons type="headphones" size="16" color="#3b82f6"></uni-icons>
        <text class="cs-text">联系客服</text>
      </view>
    </view>

    <!-- 快捷功能金刚区 -->
    <view class="nav-grid">
      <view class="nav-item" @click="goToNearby('math')">
        <view class="icon-wrap math-bg">
          <text class="nav-emoji">🧮</text>
        </view>
        <text class="nav-label">找数学老师</text>
      </view>
      <view class="nav-item" @click="goToNearby('english')">
        <view class="icon-wrap english-bg">
          <text class="nav-emoji">🔤</text>
        </view>
        <text class="nav-label">找英语老师</text>
      </view>
      <view class="nav-item" @click="goToBookings">
        <view class="icon-wrap booking-bg">
          <text class="nav-emoji">📅</text>
        </view>
        <text class="nav-label">约课记录</text>
      </view>
      <view class="nav-item" @click="goToWallet">
        <view class="icon-wrap wallet-bg">
          <text class="nav-emoji">👛</text>
        </view>
        <text class="nav-label">我的钱包</text>
      </view>
    </view>

    <!-- 个性化推荐与内容流 -->
    <view class="section-title">
      <text class="main-title">个性化推荐</text>
      <text class="sub-link" @click="goToNearby()">查看全部</text>
    </view>

    <!-- 推荐内容轮播卡片 -->
    <swiper class="recommend-swiper" next-margin="50rpx" :circular="true">
      <swiper-item v-for="teacher in recommendedTeachers" :key="teacher.id" @click="goToDetail(teacher.id)">
        <view class="teacher-card">
          <image class="teacher-cover" :src="teacher.avatarUrl" mode="aspectFill"></image>
          <view class="card-info">
            <view class="card-header">
              <text class="teacher-name">{{ teacher.realName }}</text>
              <text class="rating">★ {{ teacher.rating }}</text>
            </view>
            <text class="bio">{{ teacher.bio }}</text>
            <view class="tag-row">
              <text v-for="(tag, i) in teacher.tags" :key="i" class="tag">{{ tag }}</text>
            </view>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <!-- 教师列表信息流 -->
    <view class="section-title">
      <text class="main-title">附近优选名师</text>
    </view>

    <view class="teacher-list">
      <view 
        v-for="teacher in nearbyTeachers" 
        :key="teacher.id" 
        class="list-item" 
        @click="goToDetail(teacher.id)"
      >
        <image class="list-avatar" :src="teacher.avatarUrl" mode="aspectFill"></image>
        <view class="list-details">
          <view class="details-top">
            <text class="name">{{ teacher.realName }}</text>
            <text class="distance">{{ formatDistance(teacher.distance) }}</text>
          </view>
          <view class="mode-row">
            <text class="mode-badge" v-if="teacher.supportsOnline">✓ 支持线上</text>
            <text class="mode-badge offline" v-if="teacher.supportsOffline">✓ 支持线下上门</text>
          </view>
          <text class="list-bio">{{ teacher.bio }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../../services/api.js';
import { useUserStore } from '../../store/user.js';

const userStore = useUserStore();
const userInfo = ref(null);
const recommendedTeachers = ref([]);
const nearbyTeachers = ref([]);
const hasUnreadNotifications = ref(false);

// 加载首页核心数据
const loadData = async () => {
  try {
    // 1. 获取个人档案
    userInfo.value = await userStore.fetchProfile();

    // 2. 模拟家长当前经纬度并搜索附近名师
    const lng = 113.934;
    const lat = 22.539;
    const allTeachers = await api.searchNearbyTeachers(lng, lat, 10);
    
    nearbyTeachers.value = allTeachers;
    // 取评分最高的前两个作为个性化推荐
    recommendedTeachers.value = [...allTeachers]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);

    // 3. 检查是否有未读通知
    const notifications = await api.getNotifications();
    hasUnreadNotifications.value = notifications.some(n => !n.isRead);
  } catch (err) {
    console.error('加载首页数据失败:', err);
  }
};

// 格式化距离
const formatDistance = (dist) => {
  if (!dist) return '距离未知';
  return dist < 1 ? `${(dist * 1000).toFixed(0)}米` : `${dist.toFixed(1)}公里`;
};

// 页面路由跳转
const goToNearby = (subj = '') => {
  uni.navigateTo({
    url: `/pages/nearby/nearby?subject=${subj}`
  });
};

const goToDetail = (id) => {
  uni.navigateTo({
    url: `/pages/teacher-detail/teacher-detail?id=${id}`
  });
};

const goToBookings = () => {
  uni.navigateTo({ url: '/pages/bookings/bookings' });
};

const goToWallet = () => {
  uni.navigateTo({ url: '/pages/wallet/wallet' });
};

const goToNotifications = () => {
  uni.navigateTo({ url: '/pages/notifications/notifications' });
};

const contactCustomerService = () => {
  uni.navigateTo({ url: '/pages/chat/chat?partnerId=999' });
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.container {
  padding: 30rpx;
  background-color: #f7f9fc;
  min-height: 100vh;
}

/* 迎宾头部 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40rpx;
}
.welcome-box {
  display: flex;
  align-items: center;
}
.avatar {
  width: 90rpx;
  height: 90rpx;
  border-radius: 45rpx;
  border: 4rpx solid #fff;
  box-shadow: 0 4rpx 10rpx rgba(0,0,0,0.05);
  margin-right: 20rpx;
}
.welcome-text {
  display: flex;
  flex-direction: column;
}
.title {
  font-size: 32rpx;
  font-weight: bold;
  color: #1e293b;
}
.subtitle {
  font-size: 24rpx;
  color: #64748b;
  margin-top: 4rpx;
}
.notification-btn {
  position: relative;
  background: #fff;
  padding: 15rpx;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.02);
}
.customer-service-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background-color: #ffffff;
  border: 1rpx solid #e2e8f0;
  padding: 10rpx 20rpx;
  border-radius: 24rpx;
  box-shadow: 0 2rpx 6rpx rgba(0,0,0,0.03);
}
.cs-text {
  font-size: 22rpx;
  font-weight: bold;
  color: #334155;
}
.badge {
  position: absolute;
  top: 10rpx;
  right: 10rpx;
  width: 14rpx;
  height: 14rpx;
  background-color: #ef4444;
  border-radius: 50%;
}

/* 功能金刚区 */
.nav-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
  margin-bottom: 50rpx;
}
.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.icon-wrap {
  width: 110rpx;
  height: 110rpx;
  border-radius: 35rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15rpx;
  box-shadow: 0 6rpx 15rpx rgba(0,0,0,0.03);
}
.math-bg { background: linear-gradient(135deg, #e0f2fe, #bae6fd); }
.english-bg { background: linear-gradient(135deg, #f0fdf4, #bbf7d0); }
.booking-bg { background: linear-gradient(135deg, #fef2f2, #fecaca); }
.wallet-bg { background: linear-gradient(135deg, #fffbeb, #fef3c7); }
.nav-emoji {
  font-size: 46rpx;
}
.nav-label {
  font-size: 24rpx;
  color: #334155;
  font-weight: 500;
}

/* 栏目标题 */
.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25rpx;
  margin-top: 20rpx;
}
.main-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #0f172a;
}
.sub-link {
  font-size: 24rpx;
  color: #3b82f6;
}

/* 推荐卡片轮播 */
.recommend-swiper {
  height: 380rpx;
  margin-bottom: 40rpx;
}
.teacher-card {
  background-color: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 15rpx rgba(0,0,0,0.03);
  margin-right: 25rpx;
  height: 94%;
  display: flex;
  flex-direction: column;
}
.teacher-cover {
  width: 100%;
  height: 180rpx;
  background-color: #cbd5e1;
}
.card-info {
  padding: 20rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.teacher-name {
  font-size: 28rpx;
  font-weight: bold;
  color: #1e293b;
}
.rating {
  font-size: 24rpx;
  color: #f59e0b;
  font-weight: bold;
}
.bio {
  font-size: 22rpx;
  color: #64748b;
  margin: 10rpx 0;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}
.tag {
  font-size: 18rpx;
  color: #3b82f6;
  background-color: #eff6ff;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
}

/* 列表样式 */
.teacher-list {
  display: flex;
  flex-direction: column;
  gap: 25rpx;
}
.list-item {
  background-color: #fff;
  padding: 25rpx;
  border-radius: 24rpx;
  display: flex;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.02);
}
.list-avatar {
  width: 130rpx;
  height: 130rpx;
  border-radius: 20rpx;
  margin-right: 25rpx;
}
.list-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.details-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.name {
  font-size: 28rpx;
  font-weight: bold;
  color: #1e293b;
}
.distance {
  font-size: 22rpx;
  color: #94a3b8;
}
.mode-row {
  display: flex;
  gap: 10rpx;
  margin: 8rpx 0;
}
.mode-badge {
  font-size: 18rpx;
  color: #10b981;
  background-color: #ecfdf5;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
}
.mode-badge.offline {
  color: #8b5cf6;
  background-color: #f5f3ff;
}
.list-bio {
  font-size: 22rpx;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
