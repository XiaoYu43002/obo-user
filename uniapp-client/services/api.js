/**
 * OboTeaching API 统一接口服务层
 * 包含：家长端接口、教师端接口、钱包与公共接口
 * 采用双模设计：当 CONFIG.USE_MOCK = true 时返回高质量 Mock 数据，否则走真实网络请求
 */

import CONFIG from '../config.js';
import http from '../utils/request.js';

// ==========================================
// 1. 本地高质量 Mock 模拟数据库，用于离线/免服务器调试
// ==========================================
const MockDB = {
  // 科目列表字典
  subjects: [
    { id: 1, name: '数学', sortOrder: 0, status: 1 },
    { id: 2, name: '英语', sortOrder: 1, status: 1 },
    { id: 3, name: '物理', sortOrder: 2, status: 1 },
    { id: 4, name: '化学', sortOrder: 3, status: 1 }
  ],
  // 教师列表
  teachers: [
    {
      id: 5,
      phone: '13900000000',
      realName: '王辅导 (清华学霸)',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
      status: 1,
      auditStatus: 1,
      supportsOnline: true,
      supportsOffline: true,
      lng: '113.9350000',
      lat: '22.5400000',
      distance: 0.15, // 公里
      serviceRadiusKm: 10,
      balance: '1280.00',
      bio: '清华大学物理系，5年教学经验，擅长中高考提分，启发式教学。',
      rating: 4.9,
      tags: ['清华学霸', '名师辅导', '提分显著']
    },
    {
      id: 6,
      phone: '13888888888',
      realName: '李老师 (骨干英语教师)',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80',
      status: 1,
      auditStatus: 1,
      supportsOnline: true,
      supportsOffline: false,
      lng: '113.9390000',
      lat: '22.5420000',
      distance: 0.62,
      serviceRadiusKm: 5,
      balance: '0.00',
      bio: '原知名外语学校英语组长，授课风趣，深谙中考英语重点。',
      rating: 4.8,
      tags: ['名校骨干', '口语纯正', '亲和力强']
    },
    {
      id: 7,
      phone: '13566667777',
      realName: '张敏老师 (金牌数学教练)',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
      status: 1,
      auditStatus: 1,
      supportsOnline: false,
      supportsOffline: true,
      lng: '113.9290000',
      lat: '22.5310000',
      distance: 1.24,
      serviceRadiusKm: 8,
      balance: '500.00',
      bio: '小学奥数金牌教练，擅长思维开拓与题型总结，深受家长好评。',
      rating: 5.0,
      tags: ['奥数金牌', '逻辑严密', '教龄十年']
    }
  ],
  // 教师产品包
  products: [
    {
      product: {
        id: 1,
        name: '5节精品突破包',
        subjectId: 1,
        totalLessons: 5,
        userTotalPrice: '1000.00',
        settleTotalPrice: '800.00',
        status: 1
      },
      price: { userTotalPrice: '1000.00', settleTotalPrice: '850.00' }
    },
    {
      product: {
        id: 2,
        name: '20节提分攻坚套餐',
        subjectId: 1,
        totalLessons: 20,
        userTotalPrice: '4000.00',
        settleTotalPrice: '3000.00',
        status: 1
      },
      price: { userTotalPrice: '4000.00', settleTotalPrice: '3500.00' }
    }
  ],
  // 我的地址
  addresses: [
    {
      id: 1,
      userId: 3,
      contactName: '张女士',
      contactPhone: '13800000000',
      province: '广东省',
      city: '深圳市',
      district: '南山区',
      detail: '腾讯滨海大厦 B座12楼',
      lng: '113.9340000',
      lat: '22.5390000',
      isDefault: true
    }
  ],
  // 家长资料
  parentProfile: {
    id: 3,
    phone: '13800000000',
    nickname: '张女士',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
    inviteCode: 'AB12CD',
    balance: '650.00'
  },
  // 预约列表
  bookings: [
    {
      id: 8,
      parentId: 3,
      teacherId: 5,
      type: 1, // 1:试听
      mode: 1, // 1:线上, 2:线下
      addressId: null,
      scheduledAt: '2026-07-10T09:00:00.000Z',
      status: 1, // 0待确认, 1已确认待完成, 2已完成, 3超时取消, 4教师拒绝, 5教师违约, 6家长违约, 7申诉中, 8已裁定, 9已取消
      confirmDeadline: '2026-07-09T05:30:00.000Z',
      completionDeadline: '2026-07-10T09:00:00.000Z',
      parentConfirmedAt: null,
      teacherConfirmedAt: null,
      trialFeeOrderId: 21,
      teacherDepositOrderId: 22,
      createdAt: '2026-07-09T05:00:00.000Z',
      teacher: { id: 5, realName: '王辅导 (清华学霸)', avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80' }
    }
  ],
  // 购课列表
  purchases: [
    {
      id: 1,
      parentId: 3,
      teacherId: 5,
      productId: 2,
      mode: 1,
      addressId: null,
      totalLessons: 20,
      remainingLessons: 18,
      userTotalPrice: '4000.00',
      settleTotalPrice: '3500.00',
      purchaseOrderId: 30,
      status: 1, // 1:进行中, 2:已完成
      createdAt: '2026-07-09T06:00:00.000Z',
      productName: '20节提分攻坚套餐',
      teacherName: '王辅导 (清华学霸)'
    }
  ],
  // 课时记录
  lessons: [
    {
      id: 101,
      coursePurchaseId: 1,
      lessonNo: 1,
      status: 1, // 0待结算, 1已结算, 2申诉中, 3申诉后驳回
      settleAmount: '175.00',
      settlementDeadline: '2026-07-10T06:00:00.000Z',
      settledAt: '2026-07-10T06:00:00.000Z',
      createdAt: '2026-07-09T06:30:00.000Z',
      checkIn: null,
      dispute: null
    },
    {
      id: 102,
      coursePurchaseId: 1,
      lessonNo: 2,
      status: 0, // 待结算冷静期
      settleAmount: '175.00',
      settlementDeadline: '2026-07-11T08:00:00.000Z',
      settledAt: null,
      createdAt: '2026-07-10T08:00:00.000Z',
      checkIn: null,
      dispute: null
    }
  ],
  // 提现记录
  withdraws: [
    {
      id: 1,
      ownerRole: 'parent',
      ownerId: 3,
      amount: '100.00',
      payoutQrCodeUrl: 'https://images.unsplash.com/photo-1557200134-90327ee9fafa?auto=format&fit=crop&w=150&h=150&q=80',
      status: 1, // 0待审核, 1已通过, 2已驳回
      adminRemark: '已转账成功',
      reviewedAt: '2026-07-09T13:00:00.000Z',
      createdAt: '2026-07-09T08:00:00.000Z'
    }
  ],
  // 站内通知
  notifications: [
    {
      id: 10,
      role: 'parent',
      ownerId: 3,
      title: '试听课预约成功',
      content: '王辅导已确认接单，请您在2026-07-10 09:00准时加入线上教室！',
      isRead: false,
      createdAt: '2026-07-09T03:00:00.000Z'
    }
  ],
  // 聊天对话列表
  chats: [
    {
      id: 1,
      teacherId: 5,
      parentId: 3,
      lastMessage: '没问题，高一函数是高中的核心基础。第一堂课我会先做个小测试，评估一下孩子的漏洞在哪，然后针对性补强。',
      lastTime: '2026-07-09T02:20:00.000Z',
      unreadCount: 0,
      teacherName: '王辅导 (清华学霸)',
      teacherAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
      parentName: '张女士',
      parentAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80'
    }
  ],
  // 消息记录
  messages: [
    {
      id: 1,
      senderRole: 'teacher', // 'parent' | 'teacher'
      senderId: 5,
      receiverId: 3,
      content: '您好，张女士！我是王老师。看到您预约了我的线上数学试听课。',
      createdAt: '2026-07-09T02:15:00.000Z'
    },
    {
      id: 2,
      senderRole: 'parent',
      senderId: 3,
      receiverId: 5,
      content: '王老师您好，孩子今年上高一，数学基础有些薄弱，尤其是函数部分，想请您重点辅导一下。',
      createdAt: '2026-07-09T02:18:00.000Z'
    },
    {
      id: 3,
      senderRole: 'teacher',
      senderId: 5,
      receiverId: 3,
      content: '没问题，高一函数是高中的核心基础。第一堂课我会先做个小测试，评估一下孩子的漏洞在哪，然后针对性补强。',
      createdAt: '2026-07-09T02:20:00.000Z'
    }
  ]
};

// ==========================================
// 2. 核心 API 服务对象定义
// ==========================================
export const api = {

  // 聊天交互接口 (Chat APIs)
  getChatSessions() {
    if (CONFIG.USE_MOCK) {
      const currentRole = uni.getStorageSync(CONFIG.ROLE_KEY) || 'parent';
      if (currentRole === 'teacher') {
        return Promise.resolve(MockDB.chats.map(c => ({
          id: c.id,
          partnerId: c.parentId,
          partnerName: c.parentName,
          partnerAvatar: c.parentAvatar,
          lastMessage: c.lastMessage,
          lastTime: c.lastTime,
          unreadCount: c.unreadCount
        })));
      } else {
        return Promise.resolve(MockDB.chats.map(c => ({
          id: c.id,
          partnerId: c.teacherId,
          partnerName: c.teacherName,
          partnerAvatar: c.teacherAvatar,
          lastMessage: c.lastMessage,
          lastTime: c.lastTime,
          unreadCount: c.unreadCount
        })));
      }
    }
    return http.get('/chat/sessions');
  },

  getChatMessages(partnerId) {
    if (CONFIG.USE_MOCK) {
      const currentRole = uni.getStorageSync(CONFIG.ROLE_KEY) || 'parent';
      const myId = currentRole === 'teacher' ? 5 : 3;
      const filtered = MockDB.messages.filter(m => 
        (m.senderId === myId && m.receiverId === partnerId) || 
        (m.senderId === partnerId && m.receiverId === myId)
      );
      return Promise.resolve(filtered);
    }
    return http.get(`/chat/messages?partnerId=${partnerId}`);
  },

  sendChatMessage(partnerId, content) {
    if (CONFIG.USE_MOCK) {
      const currentRole = uni.getStorageSync(CONFIG.ROLE_KEY) || 'parent';
      const myId = currentRole === 'teacher' ? 5 : 3;
      const newMsg = {
        id: MockDB.messages.length + 1,
        senderRole: currentRole,
        senderId: myId,
        receiverId: partnerId,
        content: content,
        createdAt: new Date().toISOString()
      };
      MockDB.messages.push(newMsg);

      // 更新或创建会话列表
      let chat = MockDB.chats.find(c => 
        (c.teacherId === partnerId && c.parentId === myId) || 
        (c.parentId === partnerId && c.teacherId === myId)
      );
      if (chat) {
        chat.lastMessage = content;
        chat.lastTime = new Date().toISOString();
      } else {
        const teacher = MockDB.teachers.find(t => t.id === partnerId) || MockDB.teachers[0];
        const newChat = {
          id: MockDB.chats.length + 1,
          teacherId: currentRole === 'teacher' ? myId : partnerId,
          parentId: currentRole === 'teacher' ? partnerId : myId,
          lastMessage: content,
          lastTime: new Date().toISOString(),
          unreadCount: 0,
          teacherName: teacher.realName,
          teacherAvatar: teacher.avatarUrl,
          parentName: MockDB.parentProfile.nickname,
          parentAvatar: MockDB.parentProfile.avatarUrl
        };
        MockDB.chats.push(newChat);
      }
      return Promise.resolve(newMsg);
    }
    return http.post('/chat/messages', { partnerId, content });
  },

  // 通用/基础模块
  getSubjects() {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.subjects);
    return http.get('/subjects');
  },

  uploadFile(filePath, remark = '') {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve({
        url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80'
      });
    }
    // UniApp 标准文件上传封装
    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: `${CONFIG.API_BASE_URL}/upload`,
        filePath,
        name: 'file',
        header: {
          'Authorization': `Bearer ${uni.getStorageSync(CONFIG.TOKEN_KEY)}`
        },
        success: (res) => {
          const data = JSON.parse(res.data);
          if (data.code === 0) resolve(data.data);
          else reject(data);
        },
        fail: (err) => reject(err)
      });
    });
  },

  getNotifications() {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.notifications);
    return http.get('/notifications');
  },

  readNotification(id) {
    if (CONFIG.USE_MOCK) {
      const notif = MockDB.notifications.find(n => n.id === id);
      if (notif) notif.isRead = true;
      return Promise.resolve({ updated: true });
    }
    return http.patch(`/notifications/${id}/read`);
  },

  getTeacherReviews(teacherId) {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve({
        averageRating: 4.9,
        reviews: [
          {
            id: 1,
            parentId: 3,
            teacherId,
            bookingId: 8,
            coursePurchaseId: null,
            rating: 5,
            comment: '老师备课极其认真，重难点总结非常到位！孩子两节课下来思路豁然开朗！',
            status: 1,
            createdAt: '2026-07-08T10:00:00.000Z'
          }
        ]
      });
    }
    return http.get(`/teachers/${teacherId}/reviews`);
  },


  // ==========================================
  // 家长端接口 (Parent APIs)
  // ==========================================
  
  // 注册/登录
  sendSmsCode(phone, scene) {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve({ sent: true, debugCode: '123456' });
    }
    return http.post('/auth/sms-code', { phone, scene });
  },

  parentRegister(phone, code, inviteCode = '') {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve({ accessToken: 'MOCK_PARENT_TOKEN_JWT_XYZ', role: 'parent' });
    }
    return http.post('/auth/parent/register', { phone, code, inviteCode });
  },

  parentLogin(phone, password) {
    if (CONFIG.USE_MOCK) {
      if (phone === '13800000000' && password === '123456') {
        return Promise.resolve({ accessToken: 'MOCK_PARENT_TOKEN_JWT_XYZ', role: 'parent' });
      }
      return Promise.reject({ code: 10004, message: '账号或密码错误' });
    }
    return http.post('/auth/parent/login', { phone, password });
  },

  // 资料与地址
  getParentProfile() {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.parentProfile);
    return http.get('/user/profile');
  },

  updateParentProfile(nickname, avatarUrl) {
    if (CONFIG.USE_MOCK) {
      MockDB.parentProfile.nickname = nickname;
      MockDB.parentProfile.avatarUrl = avatarUrl;
      return Promise.resolve(MockDB.parentProfile);
    }
    return http.patch('/user/profile', { nickname, avatarUrl });
  },

  getAddresses() {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.addresses);
    return http.get('/user/addresses');
  },

  addAddress(address) {
    if (CONFIG.USE_MOCK) {
      const newAddress = { id: MockDB.addresses.length + 1, ...address };
      MockDB.addresses.push(newAddress);
      return Promise.resolve(newAddress);
    }
    return http.post('/user/addresses', address);
  },

  deleteAddress(id) {
    if (CONFIG.USE_MOCK) {
      MockDB.addresses = MockDB.addresses.filter(a => a.id !== id);
      return Promise.resolve({ deleted: true });
    }
    return http.delete(`/user/addresses/${id}`);
  },

  // 附近教师搜索
  searchNearbyTeachers(lng, lat, radiusKm = 10, mode = '', subjectId = '') {
    if (CONFIG.USE_MOCK) {
      let list = [...MockDB.teachers];
      if (subjectId) {
        // 模拟过滤数学/英语等科目
      }
      if (mode) {
        list = list.filter(t => {
          if (mode === 'online') return t.supportsOnline;
          if (mode === 'offline') return t.supportsOffline;
          return true;
        });
      }
      return Promise.resolve(list);
    }
    return http.get(`/teachers/nearby?lng=${lng}&lat=${lat}&radiusKm=${radiusKm}&mode=${mode}&subjectId=${subjectId}`);
  },

  getTeacherProducts(teacherId) {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.products);
    return http.get(`/teachers/${teacherId}/products`);
  },

  // 约课预定
  createTrialBooking(teacherId, mode, scheduledAt, addressId = null) {
    if (CONFIG.USE_MOCK) {
      const teacher = MockDB.teachers.find(t => t.id === teacherId);
      const newBooking = {
        id: MockDB.bookings.length + 10,
        parentId: 3,
        teacherId,
        type: 1,
        mode,
        addressId,
        scheduledAt,
        status: 0, // 待教师确认
        confirmDeadline: '2026-07-09T05:30:00.000Z',
        createdAt: new Date().toISOString(),
        teacher: { realName: teacher ? teacher.realName : '测试教师', avatarUrl: teacher ? teacher.avatarUrl : '' }
      };
      MockDB.bookings.push(newBooking);
      return Promise.resolve(newBooking);
    }
    return http.post('/parent/bookings/trial', { teacherId, mode, scheduledAt, addressId });
  },

  getParentBookings() {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.bookings);
    return http.get('/parent/bookings');
  },

  getBookingDetail(id) {
    if (CONFIG.USE_MOCK) {
      const b = MockDB.bookings.find(x => x.id === Number(id));
      return Promise.resolve(b || MockDB.bookings[0]);
    }
    return http.get(`/parent/bookings/${id}`);
  },

  confirmTrialCompletion(id) {
    if (CONFIG.USE_MOCK) {
      const b = MockDB.bookings.find(x => x.id === Number(id));
      if (b) {
        b.status = 2; // 已完成
        b.parentConfirmedAt = new Date().toISOString();
        b.teacherConfirmedAt = new Date().toISOString();
      }
      return Promise.resolve(b);
    }
    return http.patch(`/parent/bookings/${id}/confirm-completion`);
  },

  cancelBooking(id) {
    if (CONFIG.USE_MOCK) {
      const b = MockDB.bookings.find(x => x.id === Number(id));
      if (b) b.status = 9; // 家长主动取消
      return Promise.resolve(b);
    }
    return http.patch(`/parent/bookings/${id}/cancel`);
  },

  submitBookingAppeal(bookingId, reason, evidenceUrl = '') {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve({
        id: 1,
        bookingId,
        submittedRole: 'parent',
        reason,
        evidenceUrl,
        status: 0
      });
    }
    return http.post(`/parent/bookings/${bookingId}/appeals`, { reason, evidenceUrl });
  },

  // 购课大包
  buyCoursePackage(teacherId, productId, mode, addressId = null) {
    if (CONFIG.USE_MOCK) {
      const prodWrapper = MockDB.products.find(p => p.product.id === productId);
      const teacher = MockDB.teachers.find(t => t.id === teacherId);
      const newPurchase = {
        id: MockDB.purchases.length + 1,
        parentId: 3,
        teacherId,
        productId,
        mode,
        addressId,
        totalLessons: prodWrapper ? prodWrapper.product.totalLessons : 10,
        remainingLessons: prodWrapper ? prodWrapper.product.totalLessons : 10,
        userTotalPrice: prodWrapper ? prodWrapper.product.userTotalPrice : '2000.00',
        settleTotalPrice: prodWrapper ? prodWrapper.product.settleTotalPrice : '1600.00',
        status: 1,
        createdAt: new Date().toISOString(),
        productName: prodWrapper ? prodWrapper.product.name : '正式大包套餐',
        teacherName: teacher ? teacher.realName : '测试名师'
      };
      MockDB.purchases.push(newPurchase);
      return Promise.resolve(newPurchase);
    }
    return http.post('/parent/course-purchases', { teacherId, productId, mode, addressId });
  },

  getParentPurchases() {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.purchases);
    return http.get('/parent/course-purchases');
  },

  getPurchaseDetail(id) {
    if (CONFIG.USE_MOCK) {
      const p = MockDB.purchases.find(x => x.id === Number(id));
      return Promise.resolve(p || MockDB.purchases[0]);
    }
    return http.get(`/parent/course-purchases/${id}`);
  },

  getPurchaseLessons(purchaseId) {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.lessons);
    return http.get(`/parent/course-purchases/${purchaseId}/lesson-records`);
  },

  submitLessonDispute(lessonId, reason) {
    if (CONFIG.USE_MOCK) {
      const les = MockDB.lessons.find(l => l.id === lessonId);
      if (les) les.status = 2; // 申诉纠纷中
      return Promise.resolve({
        id: 12,
        lessonRecordId: lessonId,
        reason,
        status: 0
      });
    }
    return http.post(`/parent/lesson-records/${lessonId}/disputes`, { reason });
  },

  // 撰写评价
  rateBooking(bookingId, rating, comment = '') {
    return http.post(`/parent/bookings/${bookingId}/reviews`, { rating, comment });
  },


  // ==========================================
  // 教师端接口 (Teacher APIs)
  // ==========================================
  
  teacherRegister(phone, code, password) {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve({ accessToken: 'MOCK_TEACHER_TOKEN_JWT_123', role: 'teacher' });
    }
    return http.post('/auth/teacher/register', { phone, code, password });
  },

  teacherLogin(phone, password) {
    if (CONFIG.USE_MOCK) {
      if (phone === '13900000000' && password === '123456') {
        return Promise.resolve({ accessToken: 'MOCK_TEACHER_TOKEN_JWT_123', role: 'teacher' });
      }
      return Promise.reject({ code: 10004, message: '账号或密码错误' });
    }
    return http.post('/auth/teacher/login', { phone, password });
  },

  getTeacherProfile() {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve(MockDB.teachers[0]); // 王老师
    }
    return http.get('/teacher/profile');
  },

  updateTeacherProfile(profileData) {
    if (CONFIG.USE_MOCK) {
      const t = MockDB.teachers[0];
      Object.assign(t, profileData);
      return Promise.resolve(t);
    }
    return http.patch('/teacher/profile', profileData);
  },

  // 资质证书
  getCertificates() {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve([
        { id: 1, teacherId: 5, fileUrl: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&w=400&q=80', remark: '教师资格证正面' }
      ]);
    }
    return http.get('/teacher/certificates');
  },

  addCertificate(fileUrl, remark = '') {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve({ id: 99, fileUrl, remark });
    }
    return http.post('/teacher/certificates', { fileUrl, remark });
  },

  deleteCertificate(id) {
    if (CONFIG.USE_MOCK) return Promise.resolve({ deleted: true });
    return http.delete(`/teacher/certificates/${id}`);
  },

  // 排期管理
  getSchedules() {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve([
        { id: 1, teacherId: 5, dayOfWeek: 1, startTime: '09:00', endTime: '12:00' },
        { id: 2, teacherId: 5, dayOfWeek: 3, startTime: '14:00', endTime: '18:00' },
        { id: 3, teacherId: 5, dayOfWeek: 6, startTime: '09:00', endTime: '18:00' }
      ]);
    }
    return http.get('/teacher/schedules');
  },

  addSchedule(dayOfWeek, startTime, endTime) {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve({ id: Math.random(), dayOfWeek, startTime, endTime });
    }
    return http.post('/teacher/schedules', { dayOfWeek, startTime, endTime });
  },

  deleteSchedule(id) {
    return http.delete(`/teacher/schedules/${id}`);
  },

  // 位置同步
  updateTeacherLocation(lng, lat, serviceRadiusKm = 10) {
    if (CONFIG.USE_MOCK) {
      const t = MockDB.teachers[0];
      t.lng = String(lng);
      t.lat = String(lat);
      t.serviceRadiusKm = serviceRadiusKm;
      return Promise.resolve(t);
    }
    return http.patch('/teacher/location', { lng, lat, serviceRadiusKm });
  },

  // 接单管理
  getTeacherBookings() {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.bookings);
    return http.get('/teacher/bookings');
  },

  confirmBooking(id, approve) {
    if (CONFIG.USE_MOCK) {
      const b = MockDB.bookings.find(x => x.id === Number(id));
      if (b) {
        b.status = approve ? 1 : 4; // 1已确认, 4已拒绝
      }
      return Promise.resolve(b);
    }
    return http.patch(`/teacher/bookings/${id}/confirm`, { approve });
  },

  // 线下试听签到完成
  offlineTrialCheckIn(bookingId, lng, lat, photoUrl) {
    if (CONFIG.USE_MOCK) {
      const b = MockDB.bookings.find(x => x.id === Number(bookingId));
      if (b) b.status = 2; // 试听完成
      return Promise.resolve(b);
    }
    return http.patch(`/teacher/bookings/${bookingId}/check-in`, { lng, lat, photoUrl });
  },

  reportNoShow(bookingId, reason) {
    if (CONFIG.USE_MOCK) {
      const b = MockDB.bookings.find(x => x.id === Number(bookingId));
      if (b) b.status = 6; // 家长违约
      return Promise.resolve(b);
    }
    return http.patch(`/teacher/bookings/${bookingId}/report-no-show`, { reason });
  },

  // 正式课时管理 - 登记课时
  registerOnlineLesson(coursePurchaseId) {
    if (CONFIG.USE_MOCK) {
      const purchase = MockDB.purchases.find(p => p.id === coursePurchaseId);
      if (purchase) purchase.remainingLessons -= 1;
      const newLesson = {
        id: MockDB.lessons.length + 101,
        coursePurchaseId,
        lessonNo: 20 - (purchase ? purchase.remainingLessons : 10),
        status: 0, //冷静期
        settleAmount: '175.00',
        settlementDeadline: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
        createdAt: new Date().toISOString()
      };
      MockDB.lessons.push(newLesson);
      return Promise.resolve(newLesson);
    }
    return http.post(`/teacher/course-purchases/${coursePurchaseId}/lessons/online`);
  },

  registerOfflineLessonCheckIn(coursePurchaseId, lng, lat, photoUrl) {
    if (CONFIG.USE_MOCK) {
      return this.registerOnlineLesson(coursePurchaseId); // Mock 模式简化为一样的课时累加
    }
    return http.post(`/teacher/course-purchases/${coursePurchaseId}/lessons/offline-check-in`, { lng, lat, photoUrl });
  },


  // ==========================================
  // 3. 钱包与提现共享模块 (Wallet Modules)
  // ==========================================
  bindPayoutQrCode(qrCodeUrl) {
    if (CONFIG.USE_MOCK) {
      if (MockDB.parentProfile) MockDB.parentProfile.payoutQrCodeUrl = qrCodeUrl;
      return Promise.resolve({ id: 3, payoutQrCodeUrl: qrCodeUrl });
    }
    return http.patch('/wallet/payout-qrcode', { qrCodeUrl });
  },

  applyWithdrawal(amount) {
    if (CONFIG.USE_MOCK) {
      const req = {
        id: MockDB.withdraws.length + 1,
        ownerRole: 'parent',
        ownerId: 3,
        amount: String(amount),
        payoutQrCodeUrl: 'https://images.unsplash.com/photo-1557200134-90327ee9fafa?auto=format&fit=crop&w=150&h=150&q=80',
        status: 0,
        adminRemark: null,
        createdAt: new Date().toISOString()
      };
      MockDB.withdraws.unshift(req);
      return Promise.resolve(req);
    }
    return http.post('/wallet/withdraw-requests', { amount });
  },

  getWithdrawalRecords() {
    if (CONFIG.USE_MOCK) return Promise.resolve(MockDB.withdraws);
    return http.get('/wallet/withdraw-requests');
  },

  // 邀请返佣记录 (只读查询)
  getCommissionRecords() {
    if (CONFIG.USE_MOCK) {
      return Promise.resolve([
        { id: 1, inviterId: 2, inviteeId: 3, coursePurchaseId: 1, amount: '50.00', rate: '0.1000', createdAt: '2026-07-09T06:00:00.000Z' }
      ]);
    }
    return http.get('/wallet/commission-records');
  }
};

export default api;
