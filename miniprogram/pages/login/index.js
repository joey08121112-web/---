const db = wx.cloud.database();

Page({
  data: {
    submitting: false,
    roleOptions: [
      { key: 'student', text: '学生用户' },
      { key: 'merchant', text: '商家用户' }
    ],
    form: {
      role: 'student',
      name: '',
      avatarUrl: '',
      studentId: '',
      phone: '',
      dormitory: '',
      room: '',
      shopName: '',
      gender: '男'
    }
  },

  onInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`form.${field}`]: value
    });
  },

  onGenderChange(e) {
    this.setData({
      'form.gender': e.detail.value
    });
  },

  onChooseAvatar(e) {
    this.setData({
      'form.avatarUrl': e.detail.avatarUrl
    });
  },

  validateForm(form) {
    if (!form.name.trim()) {
      return '请先填写昵称';
    }

    if (!/^1\d{10}$/.test(form.phone.trim())) {
      return '请填写11位手机号';
    }

    if (form.role === 'student') {
      if (!form.studentId.trim()) {
        return '请先填写学号';
      }

      if (!form.dormitory.trim()) {
        return '请先填写宿舍楼';
      }

      if (!form.room.trim()) {
        return '请先填写房间号';
      }
    } else if (!form.shopName.trim()) {
      return '请先填写店铺名称';
    }

    return '';
  },

  onRoleChange(e) {
    const role = e.currentTarget.dataset.role;
    if (!role) {
      return;
    }

    this.setData({
      'form.role': role
    });
  },

  async handleLogin() {
    if (this.data.submitting) {
      return;
    }

    const form = this.data.form;
    const validateError = this.validateForm(form);

    if (validateError) {
      wx.showToast({
        title: validateError,
        icon: 'none'
      });
      return;
    }

    this.setData({ submitting: true });

    try {
      const loginRes = await wx.cloud.callFunction({
        name: 'login'
      });

      const openid = loginRes.result && (loginRes.result.openid || loginRes.result.OPENID);

      if (!openid) {
        throw new Error('未获取到openid');
      }

      const usersCol = db.collection('users');
      const queryRes = await usersCol.where({ _openid: openid }).limit(1).get();

      const userPayload = {
        openid,
        name: form.name.trim(),
        avatarUrl: form.avatarUrl,
        phone: form.phone.trim(),
        studentId: form.role === 'student' ? form.studentId.trim() : '',
        dormitory: form.role === 'student' ? form.dormitory.trim() : '',
        room: form.role === 'student' ? form.room.trim() : '',
        shopName: form.role === 'merchant' ? form.shopName.trim() : '',
        gender: form.gender,
        role: form.role,
        balance: 0,
        updatedAt: db.serverDate()
      };

      let userId = '';

      if (queryRes.data.length > 0) {
        const userDoc = queryRes.data[0];
        userId = userDoc._id;

        await usersCol.doc(userId).update({
          data: userPayload
        });
      } else {
        const addRes = await usersCol.add({
          data: {
            ...userPayload,
            createdAt: db.serverDate()
          }
        });

        userId = addRes._id;
      }

      const cacheProfile = {
        _id: userId,
        openid,
        name: form.name.trim(),
        avatarUrl: form.avatarUrl,
        phone: form.phone.trim(),
        studentId: form.role === 'student' ? form.studentId.trim() : '',
        dormitory: form.role === 'student' ? form.dormitory.trim() : '',
        room: form.role === 'student' ? form.room.trim() : '',
        shopName: form.role === 'merchant' ? form.shopName.trim() : '',
        gender: form.gender,
        role: form.role
      };

      const app = getApp();
      app.globalData.openid = openid;
      app.globalData.userProfile = cacheProfile;

      wx.setStorageSync('campus_user_profile', cacheProfile);

      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });

      setTimeout(() => {
        if (form.role === 'merchant') {
          wx.navigateTo({
            url: '/pages/merchant-orders/index'
          });
        } else {
          wx.switchTab({
            url: '/pages/home/home'
          });
        }
      }, 500);
    } catch (error) {
      const msg = (error && error.errMsg) || (error && error.message) || '登录失败，请重试';
      const extra = msg.includes('FunctionName') || msg.includes('cloud.callFunction:fail')
        ? '请先部署云函数 login 后再试。'
        : msg;

      wx.showModal({
        title: '登录失败',
        content: extra,
        showCancel: false
      });
    } finally {
      this.setData({ submitting: false });
    }
  }
});
