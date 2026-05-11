const db = wx.cloud.database();

const STATUS_META = {
  paid_pending_accept: { text: '待接单', className: 'status pending', action: '接单', next: 'accepted' },
  accepted: { text: '已接单', className: 'status accepted', action: '备餐中', next: 'preparing' },
  preparing: { text: '备餐中', className: 'status preparing', action: '开始配送', next: 'delivering' },
  delivering: { text: '配送中', className: 'status delivering', action: '确认送达', next: 'completed' },
  completed: { text: '已完成', className: 'status completed', action: '', next: '' },
  cancelled: { text: '已取消', className: 'status cancelled', action: '', next: '' }
};

Page({
  data: {
    loading: false,
    profile: null,
    orderList: [],
    orderCount: 0
  },

  onShow() {
    const profile = this.requireLogin();
    if (!profile) {
      return;
    }

    if ((profile.role || 'student') !== 'merchant') {
      wx.showModal({
        title: '无权限访问',
        content: '该页面仅商家用户可用。',
        showCancel: false,
        success: () => wx.navigateBack({ delta: 1 })
      });
      return;
    }

    this.setData({ profile });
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

  buildOrderView(order, merchantOpenid) {
    const meta = STATUS_META[order.status] || { text: '未知状态', className: 'status', action: '', next: '' };
    const items = Array.isArray(order.items) ? order.items : [];
    const myItems = items.filter((item) => (item.merchantOwnerOpenid || '') === merchantOpenid);
    const myQty = myItems.reduce((sum, item) => sum + Number(item.qty || 0), 0);
    const myAmount = myItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const firstName = myItems[0] ? myItems[0].name : '无商品';
    const merchantName = myItems[0] ? (myItems[0].merchantName || '-') : '-';

    return {
      _id: order._id,
      orderNo: order.orderNo || '-',
      userName: order.userName || '匿名同学',
      phone: order.address && order.address.phone ? order.address.phone : '',
      deliveryText: order.deliveryType === 'pickup' ? '食堂自取' : '配送到宿舍',
      merchantName,
      itemSummary: myQty > 1 ? `${firstName} 等${myQty}件` : firstName,
      myAmountText: Number(myAmount || 0).toFixed(2),
      totalText: Number(order.totalAmount || 0).toFixed(2),
      timeText: this.formatTime(order.createdAt),
      statusText: meta.text,
      statusClass: meta.className,
      canOperate: Boolean(meta.next),
      actionText: meta.action,
      rawStatus: order.status,
      nextStatus: meta.next
    };
  },

  async loadOrders() {
    const profile = this.data.profile;
    if (!profile || !profile.openid) {
      return;
    }

    this.setData({ loading: true });

    try {
      const res = await db.collection('meal_orders')
        .orderBy('createdAt', 'desc')
        .limit(100)
        .get();

      const allOrders = Array.isArray(res.data) ? res.data : [];
      const mine = allOrders
        .filter((order) => {
          const items = Array.isArray(order.items) ? order.items : [];
          return items.some((item) => (item.merchantOwnerOpenid || '') === profile.openid);
        })
        .map((order) => this.buildOrderView(order, profile.openid));

      this.setData({
        orderList: mine,
        orderCount: mine.length
      });
    } catch (error) {
      const errMsg = (error && error.errMsg) || '';
      const tips = errMsg.includes('permission')
        ? 'meal_orders 权限不足，请在云开发放开测试权限'
        : '加载商家订单失败，请稍后重试';
      wx.showToast({ title: tips, icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  async onOperateStatus(e) {
    const { id } = e.currentTarget.dataset;
    const target = this.data.orderList.find((item) => item._id === id);

    if (!target || !target.canOperate || !target.nextStatus) {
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
        status: target.rawStatus
      }).update({
        data: updateData
      });

      if (!updateRes.stats || updateRes.stats.updated === 0) {
        wx.showToast({ title: '状态已变化，请刷新后重试', icon: 'none' });
        return;
      }

      wx.showToast({ title: '状态已更新', icon: 'success' });
      await this.loadOrders();
    } catch (error) {
      wx.showToast({ title: '更新失败，请重试', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },

  viewDetail(e) {
    const { id } = e.currentTarget.dataset;
    const target = this.data.orderList.find((item) => item._id === id);

    if (!target) {
      return;
    }

    wx.showModal({
      title: '订单详情',
      content: `订单号：${target.orderNo}\n商家：${target.merchantName}\n商品：${target.itemSummary}\n商家收入：¥${target.myAmountText}\n总金额：¥${target.totalText}\n配送：${target.deliveryText}\n下单用户：${target.userName}\n联系电话：${target.phone || '-'}`,
      showCancel: false
    });
  }
});
