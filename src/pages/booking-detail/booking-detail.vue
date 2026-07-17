<template>
  <view class="page" v-if="booking">
    <view class="card">
      <text class="title">预约 #{{ booking.id }}</text>
      <text class="row">状态：{{ BOOKING_STATUS[booking.status] }}</text>
      <text class="row">模式：{{ booking.mode === 1 ? '线上' : '线下' }}</text>
      <text class="row">时间：{{ formatDateTime(booking.scheduledAt) }}</text>
      <text class="row">教师 ID：{{ booking.teacherId }}</text>
      <text class="row" v-if="booking.confirmDeadline">确认截止：{{ formatDateTime(booking.confirmDeadline) }}</text>
      <text class="row" v-if="booking.completionDeadline">完成截止：{{ formatDateTime(booking.completionDeadline) }}</text>
    </view>

    <view class="actions">
      <button v-if="booking.status === 1 && booking.mode === 1" type="primary" @click="confirm">确认试听完成</button>
      <button v-if="[0, 1].includes(booking.status)" @click="cancel">取消预约</button>
      <button v-if="booking.status === 2" type="primary" @click="rate">评价教师</button>
      <button v-if="[3,4,5,6].includes(booking.status)" @click="appeal">发起申诉</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '../../services/api.js';
import { BOOKING_STATUS, formatDateTime } from '../../utils/helpers.js';

const bookingId = ref(0);
const booking = ref(null);

onLoad((opts) => {
  bookingId.value = Number(opts.id);
});

async function load() {
  booking.value = await api.getParentBookingDetail(bookingId.value);
}

async function confirm() {
  await api.confirmTrialCompletion(bookingId.value);
  uni.showToast({ title: '已确认', icon: 'success' });
  load();
}

async function cancel() {
  uni.showModal({
    title: '取消预约',
    content: '确定取消吗？',
    success: async (res) => {
      if (res.confirm) {
        await api.cancelBooking(bookingId.value);
        load();
      }
    },
  });
}

async function rate() {
  uni.showModal({
    title: '评价',
    editable: true,
    placeholderText: '请输入评价内容',
    success: async (res) => {
      if (res.confirm) {
        await api.rateBooking(bookingId.value, 5, res.content || '');
        uni.showToast({ title: '评价成功', icon: 'success' });
      }
    },
  });
}

async function appeal() {
  uni.showModal({
    title: '申诉',
    editable: true,
    placeholderText: '申诉原因',
    success: async (res) => {
      if (res.confirm && res.content) {
        await api.submitBookingAppeal(bookingId.value, res.content);
        uni.showToast({ title: '已提交申诉', icon: 'success' });
        load();
      }
    },
  });
}

onMounted(load);
</script>

<style scoped>
.page { padding: 24rpx; }
.card { background: #fff; border-radius: 20rpx; padding: 32rpx; }
.title { font-size: 34rpx; font-weight: bold; display: block; margin-bottom: 20rpx; }
.row { display: block; font-size: 28rpx; color: #475569; margin-bottom: 12rpx; }
.actions { margin-top: 32rpx; display: flex; flex-direction: column; gap: 16rpx; }
.actions button { border-radius: 12rpx; }
</style>
