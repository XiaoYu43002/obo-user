<template>
  <view class="page">
    <view class="tabs">
      <text :class="['tab', tab === 'booking' ? 'active' : '']" @click="tab = 'booking'">试听预约</text>
      <text :class="['tab', tab === 'purchase' ? 'active' : '']" @click="tab = 'purchase'">正式购课</text>
    </view>

    <view v-if="tab === 'booking'">
      <view v-for="b in bookings" :key="b.id" class="card" @click="goBookingDetail(b.id)">
        <view class="row">
          <text class="label">预约 #{{ b.id }}</text>
          <text :class="['status', 's' + b.status]">{{ BOOKING_STATUS[b.status] }}</text>
        </view>
        <text class="time">{{ formatDateTime(b.scheduledAt) }}</text>
        <text class="sub">{{ b.mode === 1 ? '线上' : '线下' }} · 教师 ID {{ b.teacherId }}</text>
        <view class="actions" v-if="b.status === 1 && b.mode === 1" @click.stop="confirmDone(b.id)">
          <button size="mini" type="primary">确认完成</button>
        </view>
        <view class="actions" v-if="[0, 1].includes(b.status)" @click.stop="cancel(b.id)">
          <button size="mini">取消预约</button>
        </view>
      </view>
      <view v-if="!bookings.length" class="empty">暂无预约记录</view>
    </view>

    <view v-else>
      <view v-for="p in purchases" :key="p.id" class="card">
        <text class="label">购课 #{{ p.id }}</text>
        <text class="sub">剩余 {{ p.remainingLessons }}/{{ p.totalLessons }} 节 · ¥{{ formatMoney(p.userTotalPrice) }}</text>
        <text class="status">{{ p.status === 1 ? '进行中' : '已完成' }}</text>
        <button size="mini" @click="loadLessons(p.id)">查看课时</button>
      </view>
      <view v-if="!purchases.length" class="empty">暂无购课记录</view>

      <view v-if="currentLessons.length" class="lessons">
        <text class="section-title">课时记录</text>
        <view v-for="l in currentLessons" :key="l.id" class="lesson-item">
          <text>第 {{ l.lessonNo }} 节 · {{ LESSON_STATUS[l.status] }}</text>
          <text class="sub">结算 ¥{{ formatMoney(l.settleAmount) }}</text>
          <button v-if="l.status === 0" size="mini" @click="dispute(l.id)">提出异议</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { api } from '../../services/api.js';
import { BOOKING_STATUS, LESSON_STATUS, formatDateTime, formatMoney } from '../../utils/helpers.js';

const tab = ref('booking');
const bookings = ref([]);
const purchases = ref([]);
const currentLessons = ref([]);

async function load() {
  bookings.value = await api.getParentBookings();
  purchases.value = await api.getParentPurchases();
}

async function confirmDone(id) {
  await api.confirmTrialCompletion(id);
  uni.showToast({ title: '已确认', icon: 'success' });
  load();
}

async function cancel(id) {
  uni.showModal({
    title: '确认取消',
    content: '教师已确认后取消可能构成违约',
    success: async (res) => {
      if (res.confirm) {
        await api.cancelBooking(id);
        load();
      }
    },
  });
}

async function loadLessons(purchaseId) {
  currentLessons.value = await api.getPurchaseLessons(purchaseId);
}

async function dispute(lessonId) {
  uni.showModal({
    title: '课时异议',
    editable: true,
    placeholderText: '请描述异议原因',
    success: async (res) => {
      if (res.confirm && res.content) {
        await api.submitLessonDispute(lessonId, res.content);
        uni.showToast({ title: '已提交', icon: 'success' });
      }
    },
  });
}

const goBookingDetail = (id) => uni.navigateTo({ url: `/pages/booking-detail/booking-detail?id=${id}` });

onMounted(load);
onShow(load);
</script>

<style scoped>
.page { padding: 24rpx; }
.tabs { display: flex; margin-bottom: 24rpx; background: #fff; border-radius: 16rpx; overflow: hidden; }
.tab { flex: 1; text-align: center; padding: 24rpx; font-size: 28rpx; color: #64748b; }
.tab.active { background: #0284c7; color: #fff; font-weight: 600; }
.card { background: #fff; border-radius: 20rpx; padding: 24rpx; margin-bottom: 20rpx; }
.row { display: flex; justify-content: space-between; align-items: center; }
.label { font-size: 30rpx; font-weight: bold; }
.status { font-size: 24rpx; color: #0284c7; }
.time { display: block; font-size: 26rpx; margin: 8rpx 0; color: #334155; }
.sub { font-size: 24rpx; color: #94a3b8; display: block; }
.actions { margin-top: 16rpx; }
.empty { text-align: center; padding: 80rpx; color: #94a3b8; }
.lessons { margin-top: 32rpx; }
.section-title { font-size: 28rpx; font-weight: bold; display: block; margin-bottom: 16rpx; }
.lesson-item { background: #fff; padding: 20rpx; border-radius: 12rpx; margin-bottom: 12rpx; font-size: 26rpx; }
</style>
