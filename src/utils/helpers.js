/**
 * 通用工具函数
 */
import CONFIG from '../config.js';

/** 拼接完整资源 URL */
export function resolveImageUrl(url) {
  if (!url) return '/static/default-avatar.png';
  if (url.startsWith('http')) return url;
  return `${CONFIG.API_BASE_URL}${url}`;
}

/** 计算两点直线距离（公里） */
export function distanceKm(lat1, lng1, lat2, lng2) {
  if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return null;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km) {
  if (km == null) return '距离未知';
  if (km < 1) return `${Math.round(km * 1000)}米`;
  return `${km.toFixed(1)}公里`;
}

export function formatMoney(val) {
  if (val == null) return '0.00';
  const n = parseFloat(String(val));
  return Number.isNaN(n) ? '0.00' : n.toFixed(2);
}

export function formatDateTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 预约状态文案 */
export const BOOKING_STATUS = {
  0: '待教师确认',
  1: '已确认待完成',
  2: '已完成',
  3: '教师超时取消',
  4: '教师拒绝',
  5: '教师违约',
  6: '家长违约',
  7: '申诉中',
  8: '申诉已裁定',
  9: '家长已取消',
};

/** 课时状态文案 */
export const LESSON_STATUS = {
  0: '待结算',
  1: '已结算',
  2: '申诉中',
  3: '申诉驳回',
};

/** 获取当前位置，失败则返回默认坐标 */
export function getLocation() {
  return new Promise((resolve) => {
    uni.getLocation({
      type: 'gcj02',
      success: (res) => resolve({ lng: res.longitude, lat: res.latitude }),
      fail: () => resolve({ lng: CONFIG.DEFAULT_LNG, lat: CONFIG.DEFAULT_LAT }),
    });
  });
}

/** 科目名映射 */
export const SUBJECT_KEY_MAP = {
  math: '数学',
  english: '英语',
  physics: '物理',
  chemistry: '化学',
};

export default {
  resolveImageUrl,
  distanceKm,
  formatDistance,
  formatMoney,
  formatDateTime,
  getLocation,
  BOOKING_STATUS,
  LESSON_STATUS,
  SUBJECT_KEY_MAP,
};
