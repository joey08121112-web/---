const db = wx.cloud.database();

const DELIVERY_OPTIONS_BASE = [
  { key: 'delivery', text: '配送到宿舍', fee: 2 },
  { key: 'pickup', text: '食堂自取', fee: 0 }
];

const PAYMENT_OPTIONS_BASE = [
  { key: 'wechat', text: '微信支付（模拟）' },
  { key: 'balance', text: '余额支付（模拟）' }
];

Page({
  data: {
    submitting: false,
    hasOrder: false,
    order: null,
    address: {
      dormitory: '',
      room: '',
      phone: '',
      studentId: ''
    },
    deliveryType: 'delivery',
    paymentType: 'wechat',
    remark: '',
    deliveryOptions: [],
    paymentOptions: [],
    deliveryFee: 0,
    deliveryFeeText: '0.00',
    totalAmount: 0,
    totalAmountText: '0.00'
  },

  onLoad() {
    this.syncOptionViews();
  },

  onShow() {
    const profile = this.requireLogin();

    if (!profile) {
      return;
    }

    this.setData({
      address: {
        dormitory: profile.dormitory || '',
        room: profile.room || '',
        phone: profile.phone || '',
        studentId: profile.studentId || ''
      }
    });

    this.loadCheckout();
  },

  requireLogin() {
    const profile = wx.getStorageSync('campus_user_profile');

    if (!profile || !profile.openid) {
      wx.navigateTo({ url: '/pages/login/index' });
      return null;
    }

    return profile;
  },

  loadCheckout() {
    const payload = wx.getStorageSync('meal_checkout_payload');

    if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) {
      this.setData({
        order: null,
        hasOrder: false,
        deliveryFee: 0,
        deliveryFeeText: '0.00',
        totalAmount: 0,
        totalAmountText: '0.00'
      });
      return;
    }

    const items = payload.items.map((item) => {
      const qty = Number(item.qty || 0);
      const price = Number(item.price || 0);
      const amount = Number(item.amount || qty * price);

      const areaName = item.areaName || item.canteenName || '';
      const merchantName = item.merchantName || '';
      const storeText = areaName && merchantName ? `${areaName} · ${merchantName}` : (areaName || merchantName || '商家');
      const descText = item.desc ? `${storeText} · ${item.desc}` : storeText;

      return {
        ...item,
        qty,
        price,
        amount,
        amountText: amount.toFixed(2),
        priceText: price.toFixed(2),
        imageUrl: item.imageUrl || '',
        emoji: item.emoji || '🍱',
        areaId: item.areaId || item.canteenId || '',
        areaName,
        canteenId: item.canteenId || item.areaId || '',
        canteenName: item.canteenName || areaName,
        merchantId: item.merchantId || '',
        merchantName,
        merchantOwnerOpenid: item.merchantOwnerOpenid || '',
        merchantOwnerName: item.merchantOwnerName || '',
        storeText,
        descText
      };
    });

    const subtotal = Number(
      payload.subtotal || items.reduce((sum, item) => sum + Number(item.amount || 0), 0)
    );

    this.setData({
      hasOrder: true,
      order: {
        items,
        cartCount: payload.cartCount || 0,
        subtotal,
        subtotalText: subtotal.toFixed(2)
      }
    });

    this.syncOptionViews();
    this.syncAmountViews();
  },

  onInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;

    if (field === 'remark') {
      this.setData({ remark: value });
      return;
    }

    this.setData({
      [`address.${field}`]: value
    });
  },

  onSelectDelivery(e) {
    const key = e.currentTarget.dataset.key;
    if (!key) {
      return;
    }

    this.setData({ deliveryType: key });
    this.syncOptionViews();
    this.syncAmountViews();
  },

  onSelectPayment(e) {
    const key = e.currentTarget.dataset.key;
    if (!key) {
      return;
    }

    this.setData({ paymentType: key });
    this.syncOptionViews();
  },

  syncOptionViews() {
    const deliveryOptions = DELIVERY_OPTIONS_BASE.map((item) => {
      const selected = item.key === this.data.deliveryType;
      const feeLabel = Number(item.fee) > 0 ? ` (+¥${Number(item.fee).toFixed(2)})` : '';

      return {
        ...item,
        displayText: `${item.text}${feeLabel}`,
        className: selected ? 'chip active' : 'chip'
      };
    });

    const paymentOptions = PAYMENT_OPTIONS_BASE.map((item) => {
      const selected = item.key === this.data.paymentType;

      return {
        ...item,
        className: selected ? 'chip active' : 'chip'
      };
    });

    this.setData({
      deliveryOptions,
      paymentOptions
    });
  },

  syncAmountViews() {
    const order = this.data.order;
    const subtotal = order ? Number(order.subtotal || 0) : 0;

    const target = DELIVERY_OPTIONS_BASE.find((item) => item.key === this.data.deliveryType);
    const deliveryFee = target ? Number(target.fee || 0) : 0;
    const totalAmount = subtotal + deliveryFee;

    this.setData({
      deliveryFee,
      deliveryFeeText: deliveryFee.toFixed(2),
      totalAmount,
      totalAmountText: totalAmount.toFixed(2)
    });
  },

  validateAddress(address) {
    if (!address.dormitory.trim()) {
      return '请填写宿舍楼';
    }

    if (!address.room.trim()) {
      return '请填写房间号';
    }

    if (!/^1\d{10}$/.test(address.phone.trim())) {
      return '请填写11位手机号';
    }

    if (!address.studentId.trim()) {
      return '请填写学号';
    }

    return '';
  },

  async submitOrder() {
    if (this.data.submitting) {
      return;
    }

    const profile = this.requireLogin();
    if (!profile) {
      return;
    }

    if (!this.data.order || !this.data.order.items || this.data.order.items.length === 0) {
      wx.showToast({ title: '没有可提交的菜品', icon: 'none' });
      return;
    }

    const addressError = this.validateAddress(this.data.address);
    if (addressError) {
      wx.showToast({ title: addressError, icon: 'none' });
      return;
    }

    this.setData({ submitting: true });
    wx.showLoading({ title: '提交中' });

    try {
      const deliveryFee = Number(this.data.deliveryFee || 0);
      const totalAmount = Number(this.data.totalAmount || 0);
      const orderNo = `M${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;
      const merchantOpenids = Array.from(
        new Set(
          this.data.order.items
            .map((item) => (item.merchantOwnerOpenid || '').trim())
            .filter(Boolean)
        )
      );

      await db.collection('meal_orders').add({
        data: {
          orderNo,
          status: 'paid_pending_accept',
          paymentStatus: 'paid_mock',
          paymentType: this.data.paymentType,
          deliveryType: this.data.deliveryType,
          merchantOpenids,
          subtotal: Number(this.data.order.subtotal || 0),
          deliveryFee,
          totalAmount: Number(totalAmount.toFixed(2)),
          items: this.data.order.items.map((item) => ({
            productId: item.productId,
            name: item.name,
            desc: item.desc,
            note: item.note || '',
            price: Number(item.price),
            qty: Number(item.qty),
            amount: Number(item.amount),
            emoji: item.emoji || '',
            imageUrl: item.imageUrl || '',
            merchantId: item.merchantId || '',
            merchantName: item.merchantName || '',
            merchantOwnerOpenid: item.merchantOwnerOpenid || '',
            merchantOwnerName: item.merchantOwnerName || '',
            areaId: item.areaId || item.canteenId || '',
            areaName: item.areaName || item.canteenName || '',
            canteenId: item.canteenId || item.areaId || '',
            canteenName: item.canteenName || item.areaName || ''
          })),
          address: {
            dormitory: this.data.address.dormitory.trim(),
            room: this.data.address.room.trim(),
            phone: this.data.address.phone.trim(),
            studentId: this.data.address.studentId.trim()
          },
          remark: this.data.remark.trim(),
          userOpenid: profile.openid,
          userName: profile.name || '匿名同学',
          createdAt: db.serverDate(),
          updatedAt: db.serverDate()
        }
      });

      wx.removeStorageSync('meal_checkout_payload');

      wx.hideLoading();
      wx.showModal({
        title: '下单成功',
        content: `订单号：${orderNo}`,
        showCancel: false,
        success: () => {
          wx.switchTab({ url: '/pages/order/index' });
        }
      });
    } catch (error) {
      wx.hideLoading();

      const msg = (error && error.errMsg) || '';
      const tips = msg.includes('permission')
        ? 'meal_orders 集合权限不足，请在云开发里先开放测试权限。'
        : '下单失败，请稍后再试';

      wx.showModal({
        title: '下单失败',
        content: tips,
        showCancel: false
      });
    } finally {
      this.setData({ submitting: false });
    }
  },

  backToOrder() {
    wx.navigateBack({ delta: 1 });
  }
});
