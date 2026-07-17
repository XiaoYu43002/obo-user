<template>
  <view class="page">
    <view class="balance-card">
      <text class="label">账户余额（元）</text>
      <text class="amount">{{ formatMoney(balance) }}</text>
    </view>

    <view class="section">
      <text class="section-title">收款码</text>
      <image v-if="qrUrl" class="qr" :src="resolveImageUrl(qrUrl)" mode="aspectFit" @click="uploadQr"></image>
      <button v-else @click="uploadQr">上传收款码</button>
    </view>

    <view class="section">
      <text class="section-title">申请提现</text>
      <input class="input" v-model="withdrawAmount" type="digit" placeholder="提现金额" />
      <button type="primary" @click="withdraw">提交提现申请</button>
    </view>

    <view class="section">
      <text class="section-title">提现记录</text>
      <view v-for="r in records" :key="r.id" class="record">
        <text>¥ {{ formatMoney(r.amount) }}</text>
        <text class="status">{{ withdrawStatus[r.status] }}</text>
        <text class="time">{{ formatDateTime(r.createdAt) }}</text>
      </view>
      <view v-if="!records.length" class="empty">暂无记录</view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../../services/api.js';
import { useUserStore } from '../../store/user.js';
import { formatMoney, formatDateTime, resolveImageUrl } from '../../utils/helpers.js';

const userStore = useUserStore();
const balance = ref('0.00');
const qrUrl = ref('');
const withdrawAmount = ref('');
const records = ref([]);
const withdrawStatus = { 0: '待审核', 1: '已通过', 2: '已驳回' };

async function load() {
  const profile = await userStore.fetchProfile();
  balance.value = profile?.balance || '0.00';
  qrUrl.value = profile?.payoutQrCodeUrl || '';
  records.value = await api.getWithdrawalRecords();
}

async function uploadQr() {
  uni.chooseImage({
    count: 1,
    success: async (res) => {
      const uploaded = await api.uploadFile(res.tempFilePaths[0]);
      await api.bindPayoutQrCode(uploaded.url);
      qrUrl.value = uploaded.url;
      uni.showToast({ title: '绑定成功', icon: 'success' });
    },
  });
}

async function withdraw() {
  const amount = parseFloat(withdrawAmount.value);
  if (!amount || amount <= 0) {
    uni.showToast({ title: '请输入有效金额', icon: 'none' });
    return;
  }
  await api.applyWithdrawal(amount);
  uni.showToast({ title: '已提交', icon: 'success' });
  withdrawAmount.value = '';
  load();
}

onMounted(load);
</script>

<style scoped>
.page { padding: 24rpx; }
.balance-card { background: linear-gradient(135deg, #0284c7, #0ea5e9); border-radius: 24rpx; padding: 40rpx; color: #fff; margin-bottom: 24rpx; }
.label { font-size: 26rpx; opacity: 0.9; display: block; }
.amount { font-size: 64rpx; font-weight: bold; display: block; margin-top: 8rpx; }
.section { background: #fff; border-radius: 20rpx; padding: 24rpx; margin-bottom: 24rpx; }
.section-title { font-size: 28rpx; font-weight: bold; display: block; margin-bottom: 16rpx; }
.qr { width: 300rpx; height: 300rpx; background: #f1f5f9; }
.input { background: #f8fafc; height: 80rpx; padding: 0 20rpx; border-radius: 12rpx; margin-bottom: 16rpx; font-size: 28rpx; }
.record { display: flex; flex-wrap: wrap; gap: 12rpx; padding: 16rpx 0; border-bottom: 1rpx solid #f1f5f9; font-size: 26rpx; }
.status { color: #0284c7; }
.time { color: #94a3b8; width: 100%; font-size: 22rpx; }
.empty { color: #94a3b8; text-align: center; padding: 40rpx; }
</style>
