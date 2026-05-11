const db = wx.cloud.database();
const _ = db.command;

const PICKUP_STATUS_TEXT_MAP = {
  open: '待接单',
  accepted: '配送中',
  completed: '已完成'
};

const MEAL_STATUS_MAP = {
  paid_pending_accept: { text: '待接单', className: 'meal-status pending' },
  accepted: { text: '已接单', className: 'meal-status accepted' },
  preparing: { text: '备餐中', className: 'meal-status preparing' },
  delivering: { text: '配送中', className: 'meal-status delivering' },
  completed: { text: '已完成', className: 'meal-status completed' },
  cancelled: { text: '已取消', className: 'meal-status cancelled' }
};

const MEAL_FILTER_BASE = [
  { key: 'all', text: '全部' },
  { key: 'paid_pending_accept', text: '待接单' },
  { key: 'delivering', text: '配送中' },
  { key: 'completed', text: '已完成' }
];

const MEAL_NEXT_STATUS = {
  paid_pending_accept: { next: 'accepted', actionText: '模拟商家接单' },
  accepted: { next: 'preparing', actionText: '模拟开始备餐' },
  preparing: { next: 'delivering', actionText: '模拟开始配送' },
  delivering: { next: 'completed', actionText: '模拟确认送达' }
};

Page({
  data: {
    loading: false,
    mealLoading: false,
    profile: null,
    userRole: 'student',

    publishedCount: 0,
    acceptedCount: 0,
    publishedList: [],
    acceptedList: [],

    mealOrderCount: 0,
    mealFilterKey: 'all',
    mealFilters: [],
    mealOrderList: []
  },

  onLoad() {
    this.syncMealFilterViews();
  },

  onShow() {
    const profile = this.requireLogin();

    if (!profile) {
      return;
    }

    this.setData({ profile });
    this.setData({ userRole: profile.role || 'student' });
    this.loadSummary();
  },

  onPullDownRefresh() {
    this.loadSummary().finally(() => wx.stopPullDownRefresh());
  },

  requireLogin() {
    const profile = wx.getStorageSync('campus_user_profile');

    if (!profile || !profile.openid) {
      wx.navigateTo({ url: '/pages/login/index' });
      return null;
    }

    return profile;
  },

  async loadSummary() {
    const profile = this.data.profile;
    if (!profile || !profile.openid) {
      return;
    }

    this.setData({ loading: true });

    try {
      const publishedQuery = db.collection('pickup_orders').where({
        publisherOpenid: profile.openid
      });

      const acceptedQuery = db.collection('pickup_orders').where({
        runnerOpenid: profile.openid
      });

      const [publishedCountRes, acceptedCountRes, publishedRes, acceptedRes] = await Promise.all([
        publishedQuery.count(),
        acceptedQuery.count(),
        publishedQuery.orderBy('createdAt', 'desc').limit(5).get(),
        acceptedQuery.orderBy('createdAt', 'desc').limit(5).get()
      ]);

      this.setData({
        publishedCount: publishedCountRes.total,
        acceptedCount: acceptedCountRes.total,
        publishedList: (publishedRes.data || []).map((item) => this.formatPickupOrderItem(item)),
        acceptedList: (acceptedRes.data || []).map((item) => this.formatPickupOrderItem(item))
      });

      await this.loadMealOrders();
    } catch (error) {
      wx.showToast({
        title: '加载失败，请稍后重试',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  syncMealFilterViews() {
    const mealFilters = MEAL_FILTER_BASE.map((item) => ({
      ...item,
      className: this.data.mealFilterKey === item.key ? 'filter-chip active' : 'filter-chip'
    }));

    this.setData({ mealFilters });
  },

  async loadMealOrders() {
    const profile = this.data.profile;

    if (!profile || !profile.openid) {
      return;
    }

    this.setData({ mealLoading: true });

    try {
      const countQuery = db.collection('meal_orders').where({ userOpenid: profile.openid });
      const countRes = await countQuery.count();

      const whereObj = { userOpenid: profile.openid };

      if (this.data.mealFilterKey !== 'all') {
        if (this.data.mealFilterKey === 'delivering') {
          whereObj.status = _.in(['accepted', 'preparing', 'delivering']);
        } else {
          whereObj.status = this.data.mealFilterKey;
        }
      }

      const listRes = await db.collection('meal_orders')
        .where(whereObj)
        .orderBy('createdAt', 'desc')
        .limit(20)
        .get();

      this.setData({
        mealOrderCount: countRes.total,
        mealOrderList: (listRes.data || []).map((item) => this.formatMealOrderItem(item))
      });
    } catch (error) {
      const msg = (error && error.errMsg) || '';
      const tips = msg.includes('permission')
        ? 'meal_orders 权限不足，请先在云开发放开测试权限。'
        : '加载餐饮订单失败';

      wx.showToast({ title: tips, icon: 'none' });
    } finally {
      this.setData({ mealLoading: false });
    }
  },

  onChangeMealFilter(e) {
    const key = e.currentTarget.dataset.key;

    if (!key || key === this.data.mealFilterKey) {
      return;
    }

    this.setData({ mealFilterKey: key });
    this.syncMealFilterViews();
    this.loadMealOrders();
  },

  formatPickupOrderItem(item) {
    return {
      _id: item._id,
      title: `${item.platform || '平台'} · ${item.pickupPoint || '-'}`,
      statusText: PICKUP_STATUS_TEXT_MAP[item.status] || '未知状态',
      rewardText: Number(item.reward || 0).toFixed(2),
      timeText: this.formatTime(item.createdAt)
    };
  },

  formatMealOrderItem(item) {
    const statusMeta = MEAL_STATUS_MAP[item.status] || { text: '未知状态', className: 'meal-status' };
    const nextMeta = MEAL_NEXT_STATUS[item.status];

    const items = Array.isArray(item.items) ? item.items : [];
    const totalQty = items.reduce((sum, x) => sum + Number(x.qty || 0), 0);
    const firstName = items.length > 0 ? items[0].name : '无菜品';
    const summary = totalQty > 1 ? `${firstName} 等${totalQty}件` : `${firstName}`;

    const deliveryText = item.deliveryType === 'pickup' ? '食堂自取' : '配送到宿舍';

    return {
      _id: item._id,
      rawStatus: item.status,
      nextStatus: nextMeta ? nextMeta.next : '',
      canAdvance: Boolean(nextMeta),
      actionText: nextMeta ? nextMeta.actionText : '',
      orderNo: item.orderNo || '-',
      summary,
      totalText: Number(item.totalAmount || 0).toFixed(2),
      statusText: statusMeta.text,
      statusClass: statusMeta.className,
      deliveryText,
      timeText: this.formatTime(item.createdAt)
    };
  },

  formatTime(value) {
    if (!value) {
      return '';
    }

    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');

    return `${m}-${d} ${h}:${min}`;
  },

  async advanceMealStatus(e) {
    const { id } = e.currentTarget.dataset;
    const target = this.data.mealOrderList.find((item) => item._id === id);

    if (!target || !target.canAdvance || !target.nextStatus) {
      return;
    }

    const profile = this.data.profile;
    if (!profile || !profile.openid) {
      return;
    }

    wx.showLoading({ title: '更新中' });

    try {
      const updateData = {
        status: target.nextStatus,
        updatedAt: db.serverDate()
      };

      if (target.nextStatus === 'completed') {
        updateData.completedAt = db.serverDate();
      }

      const updateRes = await db.collection('meal_orders').where({
        _id: id,
        userOpenid: profile.openid,
        status: target.rawStatus
      }).update({
        data: updateData
      });

      if (!updateRes.stats || updateRes.stats.updated === 0) {
        wx.showToast({ title: '订单状态已变化，请刷新', icon: 'none' });
        return;
      }

      wx.showToast({ title: '状态已更新', icon: 'success' });
      this.loadMealOrders();
    } catch (error) {
      wx.showToast({ title: '更新失败', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },

  viewMealDetail(e) {
    const { id } = e.currentTarget.dataset;
    const target = this.data.mealOrderList.find((item) => item._id === id);

    if (!target) {
      return;
    }

    wx.showModal({
      title: '餐饮订单详情',
      content: `订单号：${target.orderNo}\n状态：${target.statusText}\n菜品：${target.summary}\n配送：${target.deliveryText}\n金额：¥${target.totalText}\n时间：${target.timeText}`,
      showCancel: false
    });
  },

  goPublish() {
    wx.switchTab({
      url: '/pages/pickup-publish/index'
    });
  },

  goHall() {
    wx.navigateTo({
      url: '/pages/pickup/index'
    });
  },

  goMealOrder() {
    wx.switchTab({
      url: '/pages/order/index'
    });
  },

  goMealPublish() {
    wx.navigateTo({
      url: '/pages/meal-publish/index'
    });
  },

  goMerchantOrders() {
    wx.navigateTo({
      url: '/pages/merchant-orders/index'
    });
  }
});
