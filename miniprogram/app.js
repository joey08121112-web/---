App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上基础库以使用云能力');
      return;
    }

    wx.cloud.init({
      env: wx.cloud.DYNAMIC_CURRENT_ENV,
      traceUser: true
    });

    this.restoreUserCache();
  },

  restoreUserCache() {
    const cacheProfile = wx.getStorageSync('campus_user_profile');

    if (cacheProfile && cacheProfile.openid) {
      this.globalData.openid = cacheProfile.openid;
      this.globalData.userProfile = cacheProfile;
    }
  },

  globalData: {
    userInfo: null,
    openid: '',
    userProfile: null
  }
});