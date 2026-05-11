const db = wx.cloud.database();

Page({
  data: {
    submitting: false,
    platformOptions: ['美团', '饿了么', '其他'],
    platformIndex: 0,
    form: {
      pickupPoint: '',
      pickupCode: '',
      dormitory: '',
      room: '',
      phoneTail: '',
      reward: '2',
      remark: ''
    }
  },

  onShow() {
    const profile = this.requireLogin();

    if (!profile) {
      return;
    }

    if (!this.data.form.dormitory && profile.dormitory) {
      this.setData({ 'form.dormitory': profile.dormitory });
    }

    if (!this.data.form.room && profile.room) {
      this.setData({ 'form.room': profile.room });
    }
  },

  requireLogin() {
    const profile = wx.getStorageSync('campus_user_profile');

    if (!profile || !profile.openid) {
      wx.navigateTo({ url: '/pages/login/index' });
      return null;
    }

    return profile;
  },

  onPlatformChange(e) {
    this.setData({ platformIndex: Number(e.detail.value || 0) });
  },

  onInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;

    this.setData({
      [`form.${field}`]: value
    });
  },

  fillDemo() {
    this.setData({
      form: {
        pickupPoint: '东门外卖取餐点',
        pickupCode: 'A8264',
        dormitory: this.data.form.dormitory || '3号楼',
        room: this.data.form.room || '204',
        phoneTail: '6789',
        reward: '3',
        remark: '到了楼下给我打电话，谢谢！'
      }
    });
  },

  validateForm(form) {
    if (!form.pickupPoint.trim()) {
      return '请填写取餐地点';
    }

    if (form.pickupCode.trim().length < 4) {
      return '取餐码至少4位';
    }

    if (!form.dormitory.trim()) {
      return '请填写送达宿舍楼';
    }

    if (!form.room.trim()) {
      return '请填写房间号';
    }

    if (!/^\d{4}$/.test(form.phoneTail.trim())) {
      return '请填写手机号后4位';
    }

    const reward = Number(form.reward);
    if (!reward || reward <= 0) {
      return '悬赏金额需大于0';
    }

    return '';
  },

  async onSubmit() {
    if (this.data.submitting) {
      return;
    }

    const profile = this.requireLogin();
    if (!profile) {
      return;
    }

    const form = this.data.form;
    const errorMsg = this.validateForm(form);

    if (errorMsg) {
      wx.showToast({ title: errorMsg, icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    try {
      await db.collection('pickup_orders').add({
        data: {
          platform: this.data.platformOptions[this.data.platformIndex],
          pickupPoint: form.pickupPoint.trim(),
          pickupCode: form.pickupCode.trim(),
          dormitory: form.dormitory.trim(),
          room: form.room.trim(),
          phoneTail: form.phoneTail.trim(),
          reward: Number(form.reward),
          remark: form.remark.trim(),
          status: 'open',
          publisherOpenid: profile.openid,
          publisherName: profile.name || '匿名同学',
          publisherAvatar: profile.avatarUrl || '',
          runnerOpenid: '',
          runnerName: '',
          createdAt: db.serverDate(),
          updatedAt: db.serverDate()
        }
      });

      wx.showToast({ title: '发布成功', icon: 'success' });

      this.setData({
        form: {
          pickupPoint: '',
          pickupCode: '',
          dormitory: profile.dormitory || '',
          room: profile.room || '',
          phoneTail: '',
          reward: '2',
          remark: ''
        }
      });

      setTimeout(() => {
        wx.showModal({
          title: '发布成功',
          content: '要立即去接单大厅查看吗？',
          confirmText: '去看看',
          cancelText: '继续发布',
          success: (res) => {
            if (res.confirm) {
              wx.navigateTo({ url: '/pages/pickup/index' });
            }
          }
        });
      }, 350);
    } catch (error) {
      const msg = (error && error.errMsg) || '发布失败，请稍后再试';
      wx.showModal({ title: '发布失败', content: msg, showCancel: false });
    } finally {
      this.setData({ submitting: false });
    }
  },

  goToHall() {
    wx.navigateTo({ url: '/pages/pickup/index' });
  },

  goToMealPublish() {
    wx.navigateTo({ url: '/pages/meal-publish/index' });
  }
});
