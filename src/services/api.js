/**
 * OboTeaching API 服务层 - 对接 obo_teacing 后端
 * 文档: D:\uniapp\obo_teacing\docs\API文档_用户端.md
 */
import CONFIG from '../config.js';
import http from '../utils/request.js';

// 聊天功能后端尚未实现，仅 Mock 模式可用
const ChatMockDB = {
  messages: [],
  sessions: [],
};

function buildQuery(params) {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export const api = {
  // ========== 认证 ==========
  sendSmsCode(phone, scene) {
    if (CONFIG.USE_MOCK) return Promise.resolve({ sent: true, debugCode: '123456' });
    return http.post('/auth/sms-code', { phone, scene });
  },

  parentRegister(phone, code, inviteCode = '') {
    if (CONFIG.USE_MOCK) return Promise.resolve({ accessToken: 'MOCK_PARENT', role: 'parent' });
    const body = { phone, code };
    if (inviteCode) body.inviteCode = inviteCode;
    return http.post('/auth/parent/register', body);
  },

  parentLogin(phone, password) {
    if (CONFIG.USE_MOCK) return Promise.resolve({ accessToken: 'MOCK_PARENT', role: 'parent' });
    return http.post('/auth/parent/login', { phone, password });
  },

  parentResetPassword(phone, code, newPassword) {
    return http.post('/auth/parent/reset-password', { phone, code, newPassword });
  },

  teacherRegister(phone, code, password) {
    if (CONFIG.USE_MOCK) return Promise.resolve({ accessToken: 'MOCK_TEACHER', role: 'teacher' });
    return http.post('/auth/teacher/register', { phone, code, password });
  },

  teacherLogin(phone, password) {
    if (CONFIG.USE_MOCK) return Promise.resolve({ accessToken: 'MOCK_TEACHER', role: 'teacher' });
    return http.post('/auth/teacher/login', { phone, password });
  },

  teacherResetPassword(phone, code, newPassword) {
    return http.post('/auth/teacher/reset-password', { phone, code, newPassword });
  },

  // ========== 公共 ==========
  getSubjects() {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve([
        { id: 1, name: '数学' },
        { id: 2, name: '英语' },
      ]);
    }
    return http.get('/subjects');
  },

  uploadFile(filePath) {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve({ url: 'https://via.placeholder.com/400' });
    }
    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: `${CONFIG.API_BASE_URL}/upload`,
        filePath,
        name: 'file',
        header: { Authorization: `Bearer ${uni.getStorageSync(CONFIG.TOKEN_KEY)}` },
        success: (res) => {
          try {
            const data = JSON.parse(res.data);
            if (data.code === 0) resolve(data.data);
            else reject(data);
          } catch (e) {
            reject(e);
          }
        },
        fail: reject,
      });
    });
  },

  getNotifications() {
    return http.get('/notifications');
  },

  readNotification(id) {
    return http.patch(`/notifications/${id}/read`);
  },

  getTeacherReviews(teacherId) {
    return http.get(`/teachers/${teacherId}/reviews`);
  },

  // ========== 家长端 ==========
  getParentProfile() {
    return http.get('/user/profile');
  },

  updateParentProfile(data) {
    return http.patch('/user/profile', data);
  },

  getAddresses() {
    return http.get('/user/addresses');
  },

  addAddress(address) {
    return http.post('/user/addresses', address);
  },

  updateAddress(id, data) {
    return http.patch(`/user/addresses/${id}`, data);
  },

  deleteAddress(id) {
    return http.delete(`/user/addresses/${id}`);
  },

  searchNearbyTeachers(lng, lat, radiusKm = 10, mode = '', subjectId = '') {
    const q = buildQuery({ lng, lat, radiusKm, mode, subjectId });
    return http.get(`/teachers/nearby${q}`);
  },

  getTeacherProducts(teacherId) {
    return http.get(`/teachers/${teacherId}/products`);
  },

  createTrialBooking(teacherId, mode, scheduledAt, addressId = null) {
    const body = { teacherId, mode, scheduledAt };
    if (addressId) body.addressId = addressId;
    return http.post('/parent/bookings/trial', body);
  },

  getParentBookings() {
    return http.get('/parent/bookings');
  },

  getParentBookingDetail(id) {
    return http.get(`/parent/bookings/${id}`);
  },

  confirmTrialCompletion(id) {
    return http.patch(`/parent/bookings/${id}/confirm-completion`);
  },

  cancelBooking(id) {
    return http.patch(`/parent/bookings/${id}/cancel`);
  },

  submitBookingAppeal(bookingId, reason, evidenceUrl = '') {
    const body = { reason };
    if (evidenceUrl) body.evidenceUrl = evidenceUrl;
    return http.post(`/parent/bookings/${bookingId}/appeals`, body);
  },

  buyCoursePackage(teacherId, productId, mode, addressId = null) {
    const body = { teacherId, productId, mode };
    if (addressId) body.addressId = addressId;
    return http.post('/parent/course-purchases', body);
  },

  getParentPurchases() {
    return http.get('/parent/course-purchases');
  },

  getPurchaseDetail(id) {
    return http.get(`/parent/course-purchases/${id}`);
  },

  getPurchaseLessons(purchaseId) {
    return http.get(`/parent/course-purchases/${purchaseId}/lesson-records`);
  },

  submitLessonDispute(lessonId, reason) {
    return http.post(`/parent/lesson-records/${lessonId}/disputes`, { reason });
  },

  rateBooking(bookingId, rating, comment = '') {
    return http.post(`/parent/bookings/${bookingId}/reviews`, { rating, comment });
  },

  rateCoursePurchase(purchaseId, rating, comment = '') {
    return http.post(`/parent/course-purchases/${purchaseId}/reviews`, { rating, comment });
  },

  // ========== 教师端 ==========
  getTeacherProfile() {
    return http.get('/teacher/profile');
  },

  updateTeacherProfile(data) {
    return http.patch('/teacher/profile', data);
  },

  getCertificates() {
    return http.get('/teacher/certificates');
  },

  addCertificate(fileUrl, remark = '') {
    return http.post('/teacher/certificates', { fileUrl, remark });
  },

  deleteCertificate(id) {
    return http.delete(`/teacher/certificates/${id}`);
  },

  getTeacherSubjects() {
    return http.get('/teacher/subjects');
  },

  setTeacherSubjects(subjectIds) {
    return http.put('/teacher/subjects', { subjectIds });
  },

  getSchedules() {
    return http.get('/teacher/schedules');
  },

  addSchedule(dayOfWeek, startTime, endTime) {
    return http.post('/teacher/schedules', { dayOfWeek, startTime, endTime });
  },

  deleteSchedule(id) {
    return http.delete(`/teacher/schedules/${id}`);
  },

  getCapabilityRequests() {
    return http.get('/teacher/capability-requests');
  },

  submitCapabilityRequest(supportsOnline, supportsOffline, reason) {
    return http.post('/teacher/capability-requests', { supportsOnline, supportsOffline, reason });
  },

  updateTeacherLocation(lng, lat, serviceRadiusKm = 10) {
    return http.patch('/teacher/location', { lng, lat, serviceRadiusKm });
  },

  getTeacherProductsSelf() {
    return http.get('/teacher/products');
  },

  getTeacherBookings() {
    return http.get('/teacher/bookings');
  },

  getTeacherBookingDetail(id) {
    return http.get(`/teacher/bookings/${id}`);
  },

  confirmBooking(id, approve) {
    return http.patch(`/teacher/bookings/${id}/confirm`, { approve });
  },

  teacherConfirmTrialCompletion(id) {
    return http.patch(`/teacher/bookings/${id}/confirm-completion`);
  },

  offlineTrialCheckIn(bookingId, lng, lat, photoUrl) {
    return http.patch(`/teacher/bookings/${bookingId}/check-in`, { lng, lat, photoUrl });
  },

  teacherSubmitBookingAppeal(bookingId, reason, evidenceUrl = '') {
    const body = { reason };
    if (evidenceUrl) body.evidenceUrl = evidenceUrl;
    return http.post(`/teacher/bookings/${bookingId}/appeals`, body);
  },

  reportNoShow(bookingId, reason) {
    return http.patch(`/teacher/bookings/${bookingId}/report-no-show`, { reason });
  },

  getTeacherPurchases() {
    return http.get('/teacher/course-purchases');
  },

  getTeacherPurchaseDetail(id) {
    return http.get(`/teacher/course-purchases/${id}`);
  },

  getTeacherPurchaseLessons(purchaseId) {
    return http.get(`/teacher/course-purchases/${purchaseId}/lesson-records`);
  },

  registerOnlineLesson(coursePurchaseId) {
    return http.post(`/teacher/course-purchases/${coursePurchaseId}/lessons/online`);
  },

  registerOfflineLessonCheckIn(coursePurchaseId, lng, lat, photoUrl) {
    return http.post(`/teacher/course-purchases/${coursePurchaseId}/lessons/offline-check-in`, {
      lng,
      lat,
      photoUrl,
    });
  },

  // ========== 钱包 ==========
  bindPayoutQrCode(qrCodeUrl) {
    return http.patch('/wallet/payout-qrcode', { qrCodeUrl });
  },

  applyWithdrawal(amount) {
    return http.post('/wallet/withdraw-requests', { amount });
  },

  getWithdrawalRecords() {
    return http.get('/wallet/withdraw-requests');
  },

  // ========== 聊天（后端未实现，Mock/本地缓存） ==========
  getChatSessions() {
    if (CONFIG.USE_MOCK) return Promise.resolve(ChatMockDB.sessions);
    return Promise.resolve([]);
  },

  getChatMessages(partnerId) {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve(
        ChatMockDB.messages.filter(
          (m) => m.senderId === partnerId || m.receiverId === partnerId
        )
      );
    }
    const cacheKey = `obo_chat_cache_${partnerId}`;
    try {
      const cached = uni.getStorageSync(cacheKey);
      return Promise.resolve(cached ? JSON.parse(cached) : []);
    } catch {
      return Promise.resolve([]);
    }
  },

  sendChatMessage(partnerId, content) {
    if (CONFIG.USE_MOCK) {
      const role = uni.getStorageSync(CONFIG.ROLE_KEY) || 'parent';
      const msg = {
        id: Date.now(),
        senderRole: role,
        senderId: role === 'parent' ? 1 : partnerId,
        receiverId: partnerId,
        content,
        createdAt: new Date().toISOString(),
      };
      ChatMockDB.messages.push(msg);
      return Promise.resolve(msg);
    }
    // 真实环境：本地缓存模拟（待后端接入后替换）
    const role = uni.getStorageSync(CONFIG.ROLE_KEY) || 'parent';
    const msg = {
      id: Date.now(),
      senderRole: role,
      content,
      createdAt: new Date().toISOString(),
    };
    const cacheKey = `obo_chat_cache_${partnerId}`;
    const list = JSON.parse(uni.getStorageSync(cacheKey) || '[]');
    list.push(msg);
    uni.setStorageSync(cacheKey, JSON.stringify(list));
    return Promise.resolve(msg);
  },
};

export default api;
