const db = wx.cloud.database();

const HOME_ORDER_STATUS_TEXT = {
  paid_pending_accept: '待接单',
  accepted: '已接单',
  preparing: '备餐中',
  delivering: '配送中',
  completed: '已送达',
  cancelled: '已取消'
};

const HOME_ORDER_STEP_INDEX = {
  paid_pending_accept: 0,
  accepted: 1,
  preparing: 1,
  delivering: 2,
  completed: 3,
  cancelled: 0
};

Page({
  data: {
    greeting: '早上好👋',
    userName: '张同学',
    searchPlaceholder: '搜索服务、商品、兼职…',
    currentBanner: 0,
    banners: [
      {
        id: 1,
        tag: '🔥今日特惠',
        title: '外卖代取\n首单立减2元',
        subtitle: '校门口到宿舍，最快18分钟送达',
        emoji: '🛵'
      },
      {
        id: 2,
        tag: '🧾打印优惠',
        title: '打印服务\n满10页减3元',
        subtitle: '支持黑白/彩印，线上提交更省心',
        emoji: '🖨️'
      },
      {
        id: 3,
        tag: '♻️闲置好物',
        title: '校园闲置\n本周热卖中',
        subtitle: '同校交易更放心，低价捡漏',
        emoji: '🎒'
      }
    ],
    quickServices: [
      { id: 1, name: '订餐', icon: '🍱', iconBg: '#FFF3F0' },
      { id: 2, name: '零食店', icon: '🍬', iconBg: '#FFF9E7' },
      { id: 3, name: '代取外卖', icon: '🛵', iconBg: '#E8F5E9' },
      { id: 4, name: '打印', icon: '🖨️', iconBg: '#E3F2FD' },
      { id: 5, name: '闲置', icon: '♻️', iconBg: '#F3E5F5' },
      { id: 6, name: '兼职', icon: '💼', iconBg: '#E0F2F1' }
    ],
    notice: {
      title: '校园公告',
      text: '本周六图书馆开放时间延长至 22:30，请同学们注意闭馆时间。',
      time: '2分钟前'
    },
    activeOrder: {
      type: '订餐',
      merchant: '第一食堂',
      status: '配送中',
      stepIndex: 2,
      steps: ['已下单', '备餐中', '配送中', '已送达'],
      item: {
        thumb: '🍱',
        name: '红烧肉套餐 + 豆浆',
        price: '¥15.00'
      }
    },
    hotList: [
      { id: 1, emoji: '🍔', name: '双层牛肉堡套餐', price: '¥22.00', publisher: '第一食堂' },
      { id: 2, emoji: '🍜', name: '番茄鸡蛋面', price: '¥12.00', publisher: '第二食堂' },
      { id: 3, emoji: '🥤', name: '冰镇果茶', price: '¥8.00', publisher: '零食小店' },
      { id: 4, emoji: '📚', name: '高数教材（9成新）', price: '¥28.00', publisher: '计算机学院 张同学' }
    ]
  },

  onShow() {
    const cacheProfile = wx.getStorageSync('campus_user_profile');

    if (!cacheProfile || !cacheProfile.openid) {
      wx.navigateTo({
        url: '/pages/login/index'
      });
      return;
    }

    this.setData({
      userName: cacheProfile.name || '张同学',
      greeting: this.getGreetingText()
    });

    this.loadLatestMealOrder(cacheProfile);
  },

  getGreetingText() {
    const hour = new Date().getHours();

    if (hour < 11) {
      return '早上好👋';
    }

    if (hour < 14) {
      return '中午好☀️';
    }

    if (hour < 19) {
      return '下午好✨';
    }

    return '晚上好🌙';
  },

  onBannerChange(e) {
    this.setData({
      currentBanner: e.detail.current
    });
  },

  onTapSearch() {
    wx.showToast({
      title: '搜索功能开发中',
      icon: 'none'
    });
  },

  onTapService(e) {
    const { name } = e.currentTarget.dataset;

    const routeMap = {
      '订餐': { type: 'tab', url: '/pages/order/index' },
      '代取外卖': { type: 'navigate', url: '/pages/pickup/index' },
      '闲置': { type: 'navigate', url: '/pages/idle/index' },
      '零食店': { type: 'navigate', url: '/pages/order/index' },
      '打印': { type: 'navigate', url: '/pages/order-confirm/index' },
      '兼职': { type: 'navigate', url: '/pages/pickup/index' }
    };

    const route = routeMap[name];

    if (!route) {
      wx.showToast({ title: `${name}功能开发中`, icon: 'none' });
      return;
    }

    if (route.type === 'tab') {
      wx.switchTab({ url: route.url });
      return;
    }

    wx.navigateTo({ url: route.url });
  },

  onTapMore() {
    wx.showToast({
      title: '更多内容开发中',
      icon: 'none'
    });
  },

  onTapCard() {
    wx.showToast({
      title: '详情功能开发中',
      icon: 'none'
    });
  },

  async loadLatestMealOrder(profile) {
    if (!profile || !profile.openid) {
      return;
    }

    try {
      const res = await db.collection('meal_orders')
        .where({ userOpenid: profile.openid })
        .orderBy('createdAt', 'desc')
        .limit(1)
        .get();

      if (!res.data || res.data.length === 0) {
        return;
      }

      const order = res.data[0];
      const items = Array.isArray(order.items) ? order.items : [];
      const totalQty = items.reduce((sum, item) => sum + Number(item.qty || 0), 0);
      const firstItem = items[0] || {};

      const itemName = firstItem.name
        ? (totalQty > 1 ? `${firstItem.name} 等${totalQty}件` : firstItem.name)
        : '暂无菜品';

      const status = HOME_ORDER_STATUS_TEXT[order.status] || '处理中';
      const stepIndex = Number.isInteger(HOME_ORDER_STEP_INDEX[order.status])
        ? HOME_ORDER_STEP_INDEX[order.status]
        : 0;

      this.setData({
        activeOrder: {
          ...this.data.activeOrder,
          merchant: firstItem.canteenName || '食堂订单',
          status,
          stepIndex,
          item: {
            thumb: firstItem.emoji || '🍱',
            name: itemName,
            price: `¥${Number(order.totalAmount || 0).toFixed(2)}`
          }
        }
      });
    } catch (error) {
      // ignore home feed query errors to keep home resilient
    }
  }
});
