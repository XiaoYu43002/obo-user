<template>
  <view class="page">
    <view v-for="n in list" :key="n.id" class="item" @click="markRead(n)">
      <view class="dot" v-if="!n.isRead"></view>
      <text class="title">{{ n.title }}</text>
      <text class="content">{{ n.content }}</text>
      <text class="time">{{ formatDateTime(n.createdAt) }}</text>
    </view>
    <view v-if="!list.length" class="empty">暂无通知</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../../services/api.js';
import { formatDateTime } from '../../utils/helpers.js';

const list = ref([]);

async function load() {
  list.value = await api.getNotifications();
}

async function markRead(n) {
  if (!n.isRead) {
    await api.readNotification(n.id);
    n.isRead = true;
  }
}

onMounted(load);
</script>

<style scoped>
.page { padding: 24rpx; }
.item { background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx; position: relative; }
.dot { position: absolute; top: 24rpx; right: 24rpx; width: 12rpx; height: 12rpx; background: #ef4444; border-radius: 50%; }
.title { font-size: 28rpx; font-weight: bold; display: block; }
.content { font-size: 26rpx; color: #64748b; margin: 8rpx 0; display: block; }
.time { font-size: 22rpx; color: #94a3b8; }
.empty { text-align: center; padding: 80rpx; color: #94a3b8; }
</style>
