const db = wx.cloud.database();

const STATUS_TEXT_MAP = {
  open: '待接单',
  accepted: '配送中',
  completed: '已完成'
};

Page({
  data: {
    loading: false,
    activeTab: 'all',
    orders: [],
    myOpenid: '',
    myName: '',
    tabs: [
      { key: 'all', text: '全部' },
      { key: 'open', text: '待接单' },
      { key: 'accepted', text: '配送中' },
      { key: 'completed', text: '已完成' }
    ]
  },

  onShow() {
    const profile = this.requireLogin();

    if (!profile) {
      return;
    }

    this.setData({
      myOpenid: profile.openid,
      myName: profile.name || '接单同学'
    });

    this.loadOrders();
  },

  onPullDownRefresh() {
    this.loadOrders().finally(() => wx.stopPullDownRefresh());
  },

  requireLogin() {
    const profile = wx.getStorageSync('campus_user_profile');

    if (!profile || !profile.openid) {
      wx.navigateTo({ url: '/pages/login/index' });
      return null;
    }

    return profile;
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;

    if (!tab || tab === this.data.activeTab) {
      return;
    }

    this.setData({ activeTab: tab });
    this.loadOrders();
  },

  async loadOrders() {
    this.setData({ loading: true });

    try {
      const { activeTab, myOpenid } = this.data;
      let query = db.collection('pickup_orders');

      if (activeTab !== 'all') {
        query = query.where({ status: activeTab });
      }

      const res = await query.orderBy('createdAt', 'desc').limit(50).get();

      const orders = (res.data || []).map((item) => this.decorateOrder(item, myOpenid));
      this.setData({ orders });
    } catch (error) {
      const msg = (error && error.errMsg) || '';
      const tips = msg.includes('permission')
        ? 'pickup_orders 集合权限不足，请先在云开发放开测试权限。'
        : '加载失败，请下拉重试';

      wx.showToast({ title: tips, icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  decorateOrder(item, myOpenid) {
    const isPublisher = item.publisherOpenid === myOpenid;
    const isRunner = item.runnerOpenid === myOpenid;

    return {
      ...item,
      statusText: STATUS_TEXT_MAP[item.status] || '未知状态',
      statusClass: `status-${item.status}`,
      rewardText: Number(item.reward || 0).toFixed(2),
      createdText: this.formatTime(item.createdAt),
      publisherName: item.publisherName || '匿名同学',
      runnerName: item.runnerName || '暂无',
      isPublisher,
      isRunner,
      showCode: isPublisher || isRunner || item.status === 'completed',
      canAccept: item.status === 'open',
      canConfirm: item.status === 'accepted' && isPublisher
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

  async acceptOrder(e) {
    const id = e.currentTarget.dataset.id;
    const order = this.data.orders.find((item) => item._id === id);

    if (!id || !order) {
      return;
    }

    if (order.publisherOpenid === this.data.myOpenid) {
      const confirmRes = await new Promise((resolve) => {
        wx.showModal({
          title: '测试提醒',
          content: '这是你自己发布的订单，是否以测试模式接单？',
          success: resolve
        });
      });

      if (!confirmRes.confirm) {
        return;
      }
    }

    wx.showLoading({ title: '接单中' });

    try {
      const updateRes = await db.collection('pickup_orders').where({
        _id: id,
        status: 'open'
      }).update({
        data: {
          status: 'accepted',
          runnerOpenid: this.data.myOpenid,
          runnerName: this.data.myName,
          acceptedAt: db.serverDate(),
          updatedAt: db.serverDate()
        }
      });

      if (!updateRes.stats || updateRes.stats.updated === 0) {
        wx.showToast({ title: '手慢了，已被他人接单', icon: 'none' });
        return;
      }

      wx.showToast({ title: '接单成功', icon: 'success' });
      this.loadOrders();
    } catch (error) {
      wx.showToast({ title: '接单失败', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },

  async confirmComplete(e) {
    const id = e.currentTarget.dataset.id;

    if (!id) {
      return;
    }

    wx.showLoading({ title: '确认中' });

    try {
      const updateRes = await db.collection('pickup_orders').where({
        _id: id,
        status: 'accepted',
        publisherOpenid: this.data.myOpenid
      }).update({
        data: {
          status: 'completed',
          completedAt: db.serverDate(),
          updatedAt: db.serverDate()
        }
      });

      if (!updateRes.stats || updateRes.stats.updated === 0) {
        wx.showToast({ title: '状态已变化，请刷新', icon: 'none' });
        return;
      }

      wx.showToast({ title: '已确认完成', icon: 'success' });
      this.loadOrders();
    } catch (error) {
      wx.showToast({ title: '确认失败', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },

  copyCode(e) {
    const code = e.currentTarget.dataset.code;

    if (!code) {
      return;
    }

    wx.setClipboardData({ data: code });
  },

  goPublish() {
    wx.switchTab({ url: '/pages/pickup-publish/index' });
  }
});