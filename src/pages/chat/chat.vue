<template>
  <view class="page">
    <view class="nav-header">
      <view class="back-btn" @click="goBack">
        <text class="back-text">◀ 返回</text>
      </view>
      <text class="partner-name">{{ partnerName }}</text>
      <view class="placeholder"></view>
    </view>

    <scroll-view class="message-scroll" scroll-y :scroll-top="scrollTop">
      <view class="message-list">
        <view
          v-for="(msg, index) in messages"
          :key="msg.id || index"
          :class="['message-item', isMyMessage(msg) ? 'my-message' : 'other-message']"
        >
          <image class="avatar" :src="isMyMessage(msg) ? myAvatar : partnerAvatar" mode="aspectFill"></image>
          <view class="bubble-wrap">
            <view class="bubble"><text>{{ msg.content }}</text></view>
            <text class="msg-time">{{ formatTime(msg.createdAt) }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="input-panel">
      <input class="chat-input" v-model="inputContent" placeholder="输入消息..." @confirm="sendMessage" />
      <button class="send-btn" :disabled="!inputContent.trim()" @click="sendMessage">发送</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '../../services/api.js';
import { useUserStore } from '../../store/user.js';
import { resolveImageUrl } from '../../utils/helpers.js';

const userStore = useUserStore();
const partnerId = ref(0);
const partnerName = ref('对话');
const partnerAvatar = ref('/static/default-avatar.png');
const myAvatar = ref('/static/default-avatar.png');
const messages = ref([]);
const inputContent = ref('');
const scrollTop = ref(0);

onLoad((opts) => {
  partnerId.value = Number(opts.partnerId) || 0;
  partnerName.value = opts.name ? decodeURIComponent(opts.name) : '对话';
});

onMounted(async () => {
  const profile = await userStore.fetchProfile();
  if (profile) {
    myAvatar.value = resolveImageUrl(profile.avatarUrl);
  }
  const stored = uni.getStorageSync('active_chat_teacher');
  if (stored && stored.id === partnerId.value) {
    partnerAvatar.value = resolveImageUrl(stored.avatarUrl);
    partnerName.value = stored.realName;
  }
  await loadMessages();
});

async function loadMessages() {
  const cacheKey = `obo_chat_cache_${partnerId.value}`;
  try {
    const cached = uni.getStorageSync(cacheKey);
    if (cached) messages.value = JSON.parse(cached);
  } catch (_) {}
  try {
    const list = await api.getChatMessages(partnerId.value);
    messages.value = list;
    uni.setStorageSync(cacheKey, JSON.stringify(list));
    scrollToBottom();
  } catch (_) {}
}

function isMyMessage(msg) {
  return msg.senderRole === 'parent';
}

async function sendMessage() {
  const content = inputContent.value.trim();
  if (!content) return;
  const cacheKey = `obo_chat_cache_${partnerId.value}`;
  const newMsg = await api.sendChatMessage(partnerId.value, content);
  messages.value.push(newMsg);
  uni.setStorageSync(cacheKey, JSON.stringify(messages.value));
  inputContent.value = '';
  scrollToBottom();

  if (partnerId.value === 999) {
    setTimeout(() => {
      messages.value.push({
        id: Date.now(),
        senderRole: 'partner',
        content: '您好，我是平台客服，请问有什么可以帮您？',
        createdAt: new Date().toISOString(),
      });
      uni.setStorageSync(cacheKey, JSON.stringify(messages.value));
      scrollToBottom();
    }, 1000);
  }
}

function scrollToBottom() {
  nextTick(() => {
    scrollTop.value = messages.value.length * 150 + Math.random();
  });
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function goBack() {
  uni.navigateBack();
}
</script>

<style scoped>
.page { display: flex; flex-direction: column; height: 100vh; background: #f8fafc; }
.nav-header { display: flex; align-items: center; justify-content: space-between; padding: 24rpx 32rpx; background: #fff; padding-top: calc(24rpx + env(safe-area-inset-top)); }
.back-text { color: #0284c7; font-size: 28rpx; }
.partner-name { font-size: 32rpx; font-weight: bold; }
.placeholder { width: 80rpx; }
.message-scroll { flex: 1; }
.message-list { padding: 24rpx; }
.message-item { display: flex; margin-bottom: 24rpx; max-width: 85%; }
.avatar { width: 72rpx; height: 72rpx; border-radius: 12rpx; background: #e2e8f0; }
.bubble-wrap { margin-left: 16rpx; }
.bubble { background: #fff; padding: 16rpx 24rpx; border-radius: 4rpx 20rpx 20rpx 20rpx; font-size: 28rpx; }
.msg-time { font-size: 20rpx; color: #94a3b8; margin-top: 4rpx; }
.my-message { align-self: flex-end; flex-direction: row-reverse; margin-left: auto; }
.my-message .bubble-wrap { margin-left: 0; margin-right: 16rpx; }
.my-message .bubble { background: #0284c7; color: #fff; border-radius: 20rpx 4rpx 20rpx 20rpx; }
.input-panel { display: flex; padding: 16rpx 24rpx; background: #fff; padding-bottom: calc(16rpx + env(safe-area-inset-bottom)); gap: 12rpx; }
.chat-input { flex: 1; height: 72rpx; background: #f1f5f9; border-radius: 36rpx; padding: 0 24rpx; font-size: 28rpx; }
.send-btn { width: 120rpx; height: 72rpx; line-height: 72rpx; background: #0284c7; color: #fff; font-size: 26rpx; border: none; border-radius: 36rpx; padding: 0; }
</style>
