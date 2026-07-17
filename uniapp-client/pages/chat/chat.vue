<template>
  <view class="container">
    <!-- 头部导航栏 -->
    <view class="nav-header">
      <view class="back-btn" @click="goBack">
        <text class="back-arrow">◀</text>
        <text class="back-text">返回</text>
      </view>
      <view class="title-area">
        <text class="partner-name">{{ partnerName }}</text>
        <text class="partner-status">● 在线交流中</text>
      </view>
      <view class="right-placeholder"></view>
    </view>

    <!-- 滚动消息区域 -->
    <scroll-view 
      class="message-scroll" 
      scroll-y="true" 
      :scroll-top="scrollTop"
      :scroll-with-animation="true"
    >
      <view class="message-list">
        <view class="time-divider">
          <text class="time-tag">今天 09:41</text>
        </view>

        <view 
          v-for="(msg, index) in messages" 
          :key="msg.id || index" 
          :class="['message-item', isMyMessage(msg) ? 'my-message' : 'other-message']"
        >
          <!-- 头像 -->
          <image 
            class="avatar" 
            :src="isMyMessage(msg) ? myAvatar : partnerAvatar" 
            mode="aspectFill"
          ></image>

          <!-- 气泡 -->
          <view class="bubble-wrap">
            <view class="bubble">
              <text class="message-text">{{ msg.content }}</text>
            </view>
            <text class="msg-time">{{ formatTime(msg.createdAt) }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部输入栏 -->
    <view class="input-panel">
      <input 
        class="chat-input" 
        type="text" 
        v-model="inputContent" 
        placeholder="输入您想沟通的内容..." 
        confirm-type="send"
        @confirm="sendMessage"
      />
      <button 
        class="send-btn" 
        :disabled="!inputContent.trim()" 
        @click="sendMessage"
      >发送</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { api } from '../../services/api.js';
import CONFIG from '../../config.js';

// 获取路由参数 (在UniApp中通过页面onload或props接收)
// 为了兼容 H5/小程序/模拟器，可从本地存储或全局状态中取值
const partnerId = ref(5); // 默认为王老师
const partnerName = ref('王辅导 (清华学霸)');
const partnerAvatar = ref('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80');

const myAvatar = ref('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80');
const currentRole = ref('parent');

const messages = ref([]);
const inputContent = ref('');
const scrollTop = ref(0);

// 获取并初始化配置与对话历史
onMounted(async () => {
  // 1. 获取当前角色和自己的头像
  currentRole.value = uni.getStorageSync(CONFIG.ROLE_KEY) || 'parent';
  if (currentRole.value === 'teacher') {
    const profile = await api.getTeacherProfile();
    if (profile) {
      myAvatar.value = profile.avatarUrl;
    }
    // 教师端与之聊天的是家长
    partnerId.value = 3; // 家长张女士
    partnerName.value = '张女士 (家长)';
    partnerAvatar.value = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80';
  } else {
    const profile = await api.getParentProfile();
    if (profile) {
      myAvatar.value = profile.avatarUrl;
      myAvatar.value = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80'; // 统一保持高画质
    }
    // 家长端与之聊天的是选中的老师
    // 这里我们从存储或默认老师里取
    const activeTeacher = uni.getStorageSync('active_chat_teacher');
    if (activeTeacher) {
      partnerId.value = activeTeacher.id;
      partnerName.value = activeTeacher.realName;
      partnerAvatar.value = activeTeacher.avatarUrl;
    }
  }

  // 2. 拉取消息历史
  await loadMessages();
});

// 加载消息流并定位到底部
async function loadMessages() {
  const cacheKey = `obo_chat_cache_${partnerId.value}`;
  try {
    // 1. 优先从离线缓存中读取，秒级展现，保证离线可用性
    const cached = uni.getStorageSync(cacheKey);
    if (cached) {
      messages.value = JSON.parse(cached);
      scrollToBottom();
    }
  } catch (err) {
    console.warn('读取离线缓存失败', err);
  }

  try {
    // 2. 异步请求最新网络/在线数据
    const list = await api.getChatMessages(partnerId.value);
    messages.value = list;
    
    // 3. 将最新消息流写入本地离线存储，以便下次离线浏览
    uni.setStorageSync(cacheKey, JSON.stringify(list));
    scrollToBottom();
  } catch (err) {
    console.error('加载最新消息失败，已使用离线数据展示', err);
  }
}

// 判定消息是否是自己发送的
function isMyMessage(msg) {
  return msg.senderRole === currentRole.value;
}

// 发送消息
async function sendMessage() {
  const content = inputContent.value.trim();
  if (!content) return;

  const cacheKey = `obo_chat_cache_${partnerId.value}`;
  try {
    const newMsg = await api.sendChatMessage(partnerId.value, content);
    messages.value.push(newMsg);
    
    // 增量同步至离线缓存中
    uni.setStorageSync(cacheKey, JSON.stringify(messages.value));

    inputContent.value = '';
    scrollToBottom();

    // Mock 模式下的智能教师/家长自动回复
    if (CONFIG.USE_MOCK) {
      simulateReply();
    }
  } catch (err) {
    uni.showToast({ title: '发送失败', icon: 'none' });
  }
}

// 模拟对方自动回复 (提升原型展示质量)
function simulateReply() {
  setTimeout(async () => {
    let replyText = '收到您的消息了，我会尽快给您详细答复！';
    if (currentRole.value === 'parent') {
      const replies = [
        '您好！孩子的具体情况我记下了。我们会重点突击弱项的，请家长放心！',
        '建议孩子可以先把这周学校的卷子整理一下，上课时我们针对错题详细剖析。',
        '没问题，高一的函数重在建立几何直观感。我会用动画和图像结合，帮助孩子快速开窍。',
        '好的，我们约定的课时间已经记在日程表上了，期待跟孩子的第一次交流！'
      ];
      replyText = replies[Math.floor(Math.random() * replies.length)];
    } else {
      const replies = [
        '老师辛苦了！孩子听课反馈非常好，说您的讲解比学校老师还要容易懂！',
        '下节课我想给孩子多加点课后作业，不知道老师怎么看？',
        '老师，我们下周时间有点冲突，想提前一小时上课可以吗？'
      ];
      replyText = replies[Math.floor(Math.random() * replies.length)];
    }

    // 写入模拟对方消息
    const partnerRole = currentRole.value === 'parent' ? 'teacher' : 'parent';
    const fakeMsg = {
      id: Date.now(),
      senderRole: partnerRole,
      senderId: partnerId.value,
      receiverId: currentRole.value === 'parent' ? 3 : 5,
      content: replyText,
      createdAt: new Date().toISOString()
    };
    
    messages.value.push(fakeMsg);
    
    // 同步写入离线存储
    const cacheKey = `obo_chat_cache_${partnerId.value}`;
    uni.setStorageSync(cacheKey, JSON.stringify(messages.value));

    scrollToBottom();
    uni.showToast({ title: '收到新消息', icon: 'success' });
  }, 2000);
}

// 滚动到底部
function scrollToBottom() {
  nextTick(() => {
    // 预估一个足够大的高度使其滚动到底
    scrollTop.value = messages.value.length * 150 + Math.random();
  });
}

// 简易时间格式化
function formatTime(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

// 返回
function goBack() {
  uni.navigateBack();
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8fafc;
}

/* 头部导航栏 */
.nav-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  background-color: #ffffff;
  border-bottom: 2rpx solid #f1f5f9;
}

.back-btn {
  display: flex;
  align-items: center;
}

.back-arrow {
  font-size: 24rpx;
  color: #0284c7;
  margin-right: 8rpx;
}

.back-text {
  font-size: 28rpx;
  color: #0284c7;
  font-weight: 500;
}

.title-area {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.partner-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #1e293b;
}

.partner-status {
  font-size: 20rpx;
  color: #10b981;
  margin-top: 4rpx;
  font-weight: 600;
}

.right-placeholder {
  width: 100rpx;
}

/* 消息滚动区 */
.message-scroll {
  flex: 1;
  overflow: hidden;
}

.message-list {
  padding: 32rpx;
  display: flex;
  flex-direction: column;
}

.time-divider {
  display: flex;
  justify-content: center;
  margin-bottom: 32rpx;
}

.time-tag {
  background-color: #e2e8f0;
  color: #64748b;
  font-size: 20rpx;
  padding: 6rpx 16rpx;
  border-radius: 100rpx;
}

.message-item {
  display: flex;
  margin-bottom: 32rpx;
  max-width: 80%;
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 20rpx;
  background-color: #cbd5e1;
}

.bubble-wrap {
  display: flex;
  flex-direction: column;
  margin-left: 20rpx;
}

.bubble {
  background-color: #ffffff;
  border-radius: 4rpx 24rpx 24rpx 24rpx;
  padding: 20rpx 28rpx;
  box-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.02);
}

.message-text {
  font-size: 28rpx;
  color: #334155;
  line-height: 1.5;
}

.msg-time {
  font-size: 20rpx;
  color: #94a3b8;
  margin-top: 8rpx;
  align-self: flex-start;
}

/* 我发送的消息样式 */
.my-message {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.my-message .bubble-wrap {
  margin-left: 0;
  margin-right: 20rpx;
  align-items: flex-end;
}

.my-message .bubble {
  background-color: #0284c7;
  border-radius: 24rpx 4rpx 24rpx 24rpx;
}

.my-message .message-text {
  color: #ffffff;
}

.my-message .msg-time {
  align-self: flex-end;
}

/* 底部输入栏 */
.input-panel {
  display: flex;
  align-items: center;
  padding: 20rpx 32rpx;
  background-color: #ffffff;
  border-top: 2rpx solid #f1f5f9;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
}

.chat-input {
  flex: 1;
  height: 72rpx;
  background-color: #f1f5f9;
  border-radius: 36rpx;
  padding: 0 32rpx;
  font-size: 28rpx;
  color: #334155;
}

.send-btn {
  width: 130rpx;
  height: 72rpx;
  line-height: 72rpx;
  background-color: #0284c7;
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 700;
  border-radius: 36rpx;
  margin-left: 16rpx;
  padding: 0;
  text-align: center;
  border: none;
}

.send-btn[disabled] {
  background-color: #cbd5e1;
  color: #94a3b8;
}
</style>
