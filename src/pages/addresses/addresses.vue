<template>
  <view class="page">
    <view v-for="a in list" :key="a.id" class="card">
      <text class="name">{{ a.contactName }} {{ a.contactPhone }}</text>
      <text class="addr">{{ a.province }}{{ a.city }}{{ a.district }}{{ a.detail }}</text>
      <text class="default" v-if="a.isDefault">默认地址</text>
      <button size="mini" @click="remove(a.id)">删除</button>
    </view>

    <view class="form">
      <text class="form-title">新增地址</text>
      <input v-model="form.contactName" placeholder="联系人" class="input" />
      <input v-model="form.contactPhone" placeholder="联系电话" class="input" />
      <input v-model="form.province" placeholder="省" class="input" />
      <input v-model="form.city" placeholder="市" class="input" />
      <input v-model="form.district" placeholder="区" class="input" />
      <input v-model="form.detail" placeholder="详细地址" class="input" />
      <button type="primary" @click="add">保存地址</button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { api } from '../../services/api.js';
import { getLocation } from '../../utils/helpers.js';

const list = ref([]);
const form = reactive({
  contactName: '',
  contactPhone: '',
  province: '广东省',
  city: '深圳市',
  district: '南山区',
  detail: '',
  lng: null,
  lat: null,
  isDefault: true,
});

async function load() {
  list.value = await api.getAddresses();
}

async function add() {
  const { lng, lat } = await getLocation();
  form.lng = lng;
  form.lat = lat;
  await api.addAddress({ ...form });
  uni.showToast({ title: '已保存', icon: 'success' });
  Object.assign(form, { contactName: '', contactPhone: '', detail: '' });
  load();
}

async function remove(id) {
  uni.showModal({
    title: '删除地址',
    success: async (res) => {
      if (res.confirm) {
        await api.deleteAddress(id);
        load();
      }
    },
  });
}

onMounted(load);
</script>

<style scoped>
.page { padding: 24rpx; }
.card { background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx; }
.name { font-size: 28rpx; font-weight: bold; display: block; }
.addr { font-size: 26rpx; color: #64748b; display: block; margin: 8rpx 0; }
.default { font-size: 22rpx; color: #0284c7; }
.form { background: #fff; border-radius: 16rpx; padding: 24rpx; margin-top: 24rpx; }
.form-title { font-size: 28rpx; font-weight: bold; display: block; margin-bottom: 16rpx; }
.input { background: #f8fafc; height: 72rpx; padding: 0 20rpx; border-radius: 8rpx; margin-bottom: 12rpx; font-size: 28rpx; }
</style>
