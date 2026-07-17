<template>
  <view class="page" v-if="teacher">
    <view class="hero">
      <image class="avatar" :src="resolveImageUrl(teacher.avatarUrl)" mode="aspectFill"></image>
      <view class="hero-info">
        <text class="name">{{ teacher.realName }}</text>
        <text class="rating" v-if="reviews.averageRating">★ {{ reviews.averageRating }} 分</text>
        <view class="modes">
          <text v-if="teacher.supportsOnline" class="mode">支持线上</text>
          <text v-if="teacher.supportsOffline" class="mode offline">支持线下</text>
        </view>
      </view>
    </view>

    <view class="section">
      <text class="section-title">课程套餐</text>
      <view v-for="item in products" :key="item.product.id" class="product-card">
        <text class="pname">{{ item.product.name }}</text>
        <text class="plesson">{{ item.product.totalLessons }} 节课</text>
        <text class="pprice">¥ {{ formatMoney(item.price.userTotalPrice) }}</text>
        <button class="buy-btn" size="mini" @click="openBuy(item)">购买</button>
      </view>
      <view v-if="!products.length" class="empty">暂无在售套餐</view>
    </view>

    <view class="section">
      <text class="section-title">家长评价</text>
      <view v-for="r in reviews.reviews" :key="r.id" class="review">
        <text class="stars">{{ '★'.repeat(r.rating) }}</text>
        <text class="comment">{{ r.comment || '未填写评论' }}</text>
      </view>
      <view v-if="!reviews.reviews?.length" class="empty">暂无评价</view>
    </view>

    <view class="footer">
      <button class="chat-btn" @click="goChat">联系老师</button>
      <button class="trial-btn" @click="openTrial">预约试听 ¥50</button>
    </view>

    <!-- 试听弹窗 -->
    <view class="modal-mask" v-if="showTrial" @click="showTrial = false">
      <view class="modal" @click.stop>
        <text class="modal-title">预约试听课</text>
        <view class="mode-row">
          <text :class="['m', trialMode === 1 ? 'on' : '']" @click="trialMode = 1">线上</text>
          <text :class="['m', trialMode === 2 ? 'on' : '']" @click="trialMode = 2" v-if="teacher.supportsOffline">线下</text>
        </view>
        <picker mode="date" @change="onDateChange">
          <view class="picker-row">日期：{{ trialDate || '请选择' }}</view>
        </picker>
        <picker mode="time" @change="onTimeChange">
          <view class="picker-row">时间：{{ trialTime || '请选择' }}</view>
        </picker>
        <picker v-if="trialMode === 2" :range="addressLabels" @change="onAddressChange">
          <view class="picker-row">地址：{{ selectedAddressLabel }}</view>
        </picker>
        <button class="confirm-btn" @click="submitTrial">确认预约</button>
      </view>
    </view>

    <!-- 购课弹窗 -->
    <view class="modal-mask" v-if="showBuy" @click="showBuy = false">
      <view class="modal" @click.stop>
        <text class="modal-title">购买 {{ buyProduct?.product?.name }}</text>
        <text class="price">¥ {{ formatMoney(buyProduct?.price?.userTotalPrice) }}</text>
        <view class="mode-row">
          <text :class="['m', buyMode === 1 ? 'on' : '']" @click="buyMode = 1">线上</text>
          <text :class="['m', buyMode === 2 ? 'on' : '']" @click="buyMode = 2" v-if="teacher.supportsOffline">线下</text>
        </view>
        <picker v-if="buyMode === 2" :range="addressLabels" @change="onBuyAddressChange">
          <view class="picker-row">地址：{{ buyAddressLabel }}</view>
        </picker>
        <button class="confirm-btn" @click="submitBuy">确认购买</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '../../services/api.js';
import { resolveImageUrl, formatMoney } from '../../utils/helpers.js';

const teacherId = ref(0);
const teacher = ref(null);
const products = ref([]);
const reviews = ref({ averageRating: null, reviews: [] });
const addresses = ref([]);

const showTrial = ref(false);
const trialMode = ref(1);
const trialDate = ref('');
const trialTime = ref('');
const trialAddressId = ref(null);

const showBuy = ref(false);
const buyProduct = ref(null);
const buyMode = ref(1);
const buyAddressId = ref(null);

const addressLabels = computed(() => addresses.value.map((a) => `${a.city}${a.district}${a.detail}`));
const selectedAddressLabel = computed(() => {
  const a = addresses.value.find((x) => x.id === trialAddressId.value);
  return a ? `${a.city}${a.district}${a.detail}` : '请选择地址';
});
const buyAddressLabel = computed(() => {
  const a = addresses.value.find((x) => x.id === buyAddressId.value);
  return a ? `${a.city}${a.district}${a.detail}` : '请选择地址';
});

onLoad((opts) => {
  teacherId.value = Number(opts.id);
});

async function load() {
  const { lng, lat } = await import('../../utils/helpers.js').then((m) => m.getLocation());
  const list = await api.searchNearbyTeachers(lng, lat, 200);
  teacher.value = list.find((t) => t.id === teacherId.value) || list[0];
  if (!teacher.value) {
    uni.showToast({ title: '教师不存在', icon: 'none' });
    return;
  }
  products.value = await api.getTeacherProducts(teacherId.value);
  reviews.value = await api.getTeacherReviews(teacherId.value);
  addresses.value = await api.getAddresses();
  if (addresses.value.length) {
    trialAddressId.value = addresses.value.find((a) => a.isDefault)?.id || addresses.value[0].id;
    buyAddressId.value = trialAddressId.value;
  }
}

function openTrial() {
  showTrial.value = true;
}
function openBuy(item) {
  buyProduct.value = item;
  showBuy.value = true;
}
function onDateChange(e) { trialDate.value = e.detail.value; }
function onTimeChange(e) { trialTime.value = e.detail.value; }
function onAddressChange(e) {
  trialAddressId.value = addresses.value[Number(e.detail.value)]?.id;
}
function onBuyAddressChange(e) {
  buyAddressId.value = addresses.value[Number(e.detail.value)]?.id;
}

async function submitTrial() {
  if (!trialDate.value || !trialTime.value) {
    uni.showToast({ title: '请选择上课时间', icon: 'none' });
    return;
  }
  if (trialMode.value === 2 && !trialAddressId.value) {
    uni.showToast({ title: '请选择上课地址', icon: 'none' });
    return;
  }
  const scheduledAt = new Date(`${trialDate.value}T${trialTime.value}:00`).toISOString();
  try {
    await api.createTrialBooking(
      teacherId.value,
      trialMode.value,
      scheduledAt,
      trialMode.value === 2 ? trialAddressId.value : null
    );
    uni.showToast({ title: '预约成功', icon: 'success' });
    showTrial.value = false;
    setTimeout(() => uni.navigateTo({ url: '/pages/bookings/bookings' }), 800);
  } catch (e) {
    console.error(e);
  }
}

async function submitBuy() {
  if (buyMode.value === 2 && !buyAddressId.value) {
    uni.showToast({ title: '请选择地址', icon: 'none' });
    return;
  }
  try {
    await api.buyCoursePackage(
      teacherId.value,
      buyProduct.value.product.id,
      buyMode.value,
      buyMode.value === 2 ? buyAddressId.value : null
    );
    uni.showToast({ title: '购买成功', icon: 'success' });
    showBuy.value = false;
  } catch (e) {
    console.error(e);
  }
}

function goChat() {
  uni.setStorageSync('active_chat_teacher', {
    id: teacherId.value,
    realName: teacher.value.realName,
    avatarUrl: teacher.value.avatarUrl,
  });
  uni.navigateTo({ url: `/pages/chat/chat?partnerId=${teacherId.value}&name=${teacher.value.realName}` });
}

onMounted(load);
</script>

<style scoped>
.page { padding-bottom: 160rpx; }
.hero { display: flex; padding: 32rpx; background: #fff; }
.avatar { width: 160rpx; height: 160rpx; border-radius: 20rpx; margin-right: 24rpx; background: #e2e8f0; }
.name { font-size: 36rpx; font-weight: bold; display: block; }
.rating { color: #f59e0b; font-size: 26rpx; }
.modes { display: flex; gap: 8rpx; margin-top: 12rpx; }
.mode { font-size: 22rpx; background: #ecfdf5; color: #10b981; padding: 4rpx 12rpx; border-radius: 6rpx; }
.mode.offline { background: #f5f3ff; color: #8b5cf6; }
.section { margin: 24rpx; background: #fff; border-radius: 20rpx; padding: 24rpx; }
.section-title { font-size: 30rpx; font-weight: bold; display: block; margin-bottom: 16rpx; }
.product-card { display: flex; align-items: center; flex-wrap: wrap; gap: 12rpx; padding: 16rpx 0; border-bottom: 1rpx solid #f1f5f9; }
.pname { font-size: 28rpx; flex: 1; }
.pprice { color: #ef4444; font-weight: bold; }
.buy-btn { background: #0284c7; color: #fff; }
.review { padding: 12rpx 0; border-bottom: 1rpx solid #f1f5f9; }
.stars { color: #f59e0b; font-size: 24rpx; }
.comment { font-size: 26rpx; color: #64748b; display: block; margin-top: 4rpx; }
.empty { color: #94a3b8; font-size: 26rpx; padding: 20rpx 0; }
.footer { position: fixed; bottom: 0; left: 0; right: 0; display: flex; gap: 16rpx; padding: 20rpx 32rpx; background: #fff; box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.05); padding-bottom: calc(20rpx + env(safe-area-inset-bottom)); }
.chat-btn { flex: 1; background: #f1f5f9; color: #334155; border: none; border-radius: 12rpx; }
.trial-btn { flex: 2; background: #0284c7; color: #fff; border: none; border-radius: 12rpx; }
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: flex-end; z-index: 100; }
.modal { width: 100%; background: #fff; border-radius: 32rpx 32rpx 0 0; padding: 40rpx; }
.modal-title { font-size: 32rpx; font-weight: bold; display: block; margin-bottom: 24rpx; }
.mode-row { display: flex; gap: 16rpx; margin-bottom: 20rpx; }
.m { padding: 12rpx 32rpx; background: #f1f5f9; border-radius: 12rpx; font-size: 26rpx; }
.m.on { background: #0284c7; color: #fff; }
.picker-row { padding: 20rpx; background: #f8fafc; border-radius: 12rpx; margin-bottom: 16rpx; font-size: 28rpx; }
.confirm-btn { background: #0284c7; color: #fff; border: none; border-radius: 12rpx; margin-top: 20rpx; }
.price { font-size: 40rpx; color: #ef4444; font-weight: bold; display: block; margin-bottom: 20rpx; }
</style>
