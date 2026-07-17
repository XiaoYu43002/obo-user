<template>
  <view class="page">
    <view class="filters">
      <picker :range="subjectNames" @change="onSubjectChange">
        <view class="filter-chip">{{ currentSubjectName }}</view>
      </picker>
      <view :class="['filter-chip', mode === '' ? 'active' : '']" @click="mode = ''">全部</view>
      <view :class="['filter-chip', mode === 'online' ? 'active' : '']" @click="mode = 'online'">线上</view>
      <view :class="['filter-chip', mode === 'offline' ? 'active' : '']" @click="mode = 'offline'">线下</view>
    </view>

    <view class="list" v-if="teachers.length">
      <view v-for="t in teachers" :key="t.id" class="item" @click="goDetail(t.id)">
        <image class="avatar" :src="resolveImageUrl(t.avatarUrl)" mode="aspectFill"></image>
        <view class="info">
          <text class="name">{{ t.realName }}</text>
          <view class="tags">
            <text v-if="t.supportsOnline" class="tag">线上</text>
            <text v-if="t.supportsOffline" class="tag offline">线下</text>
            <text class="dist">{{ formatDistance(t.distance) }}</text>
          </view>
          <text class="rating" v-if="t.averageRating">评分 {{ t.averageRating }}</text>
        </view>
      </view>
    </view>
    <view class="empty" v-else-if="!loading">未找到符合条件的教师</view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '../../services/api.js';
import { resolveImageUrl, formatDistance, getLocation, distanceKm, SUBJECT_KEY_MAP } from '../../utils/helpers.js';

const teachers = ref([]);
const subjects = ref([]);
const subjectId = ref('');
const mode = ref('');
const loading = ref(false);
const querySubject = ref('');

const subjectNames = computed(() => ['全部科目', ...subjects.value.map((s) => s.name)]);
const currentSubjectName = computed(() => {
  if (!subjectId.value) return '全部科目';
  return subjects.value.find((s) => s.id === Number(subjectId.value))?.name || '全部科目';
});

onLoad((opts) => {
  if (opts.subject) querySubject.value = opts.subject;
});

async function loadTeachers() {
  loading.value = true;
  try {
    const { lng, lat } = await getLocation();
    const list = await api.searchNearbyTeachers(lng, lat, 20, mode.value, subjectId.value);
    teachers.value = await Promise.all(
      list.map(async (t) => {
        const dist = distanceKm(lat, lng, parseFloat(t.lat), parseFloat(t.lng));
        let averageRating = null;
        try {
          const r = await api.getTeacherReviews(t.id);
          averageRating = r.averageRating;
        } catch (_) {}
        return { ...t, distance: dist, averageRating };
      })
    );
  } finally {
    loading.value = false;
  }
}

async function init() {
  subjects.value = await api.getSubjects();
  if (querySubject.value) {
    const key = SUBJECT_KEY_MAP[querySubject.value];
    const found = subjects.value.find((s) => s.name === key);
    if (found) subjectId.value = found.id;
  }
  await loadTeachers();
}

function onSubjectChange(e) {
  const idx = Number(e.detail.value);
  subjectId.value = idx === 0 ? '' : subjects.value[idx - 1].id;
  loadTeachers();
}

const goDetail = (id) => uni.navigateTo({ url: `/pages/teacher-detail/teacher-detail?id=${id}` });

watch(mode, loadTeachers);

onMounted(init);
</script>

<style scoped>
.page { padding: 24rpx; }
.filters { display: flex; flex-wrap: wrap; gap: 16rpx; margin-bottom: 24rpx; }
.filter-chip { padding: 12rpx 24rpx; background: #fff; border-radius: 999rpx; font-size: 24rpx; color: #64748b; }
.filter-chip.active { background: #0284c7; color: #fff; }
.item { display: flex; background: #fff; padding: 24rpx; border-radius: 20rpx; margin-bottom: 20rpx; }
.avatar { width: 120rpx; height: 120rpx; border-radius: 16rpx; margin-right: 20rpx; background: #e2e8f0; }
.info { flex: 1; }
.name { font-size: 30rpx; font-weight: bold; display: block; }
.tags { display: flex; gap: 8rpx; margin: 8rpx 0; align-items: center; }
.tag { font-size: 20rpx; background: #ecfdf5; color: #10b981; padding: 4rpx 12rpx; border-radius: 6rpx; }
.tag.offline { background: #f5f3ff; color: #8b5cf6; }
.dist { font-size: 22rpx; color: #94a3b8; margin-left: auto; }
.rating { font-size: 24rpx; color: #f59e0b; }
.empty { text-align: center; padding: 100rpx 0; color: #94a3b8; }
</style>
