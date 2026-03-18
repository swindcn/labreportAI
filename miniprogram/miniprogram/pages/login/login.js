const app = getApp();

Page({
  data: {
    agreed: false
  },

  onLoad() {
    if (app.isLoggedIn()) {
      wx.switchTab({ url: '/pages/index/index' });
    }
  },

  onAgreementChange(e) {
    this.setData({
      agreed: e.detail.value.length > 0
    });
  },

  async onGetUserInfo(e) {
    if (!this.data.agreed) {
      wx.showToast({ title: '请先同意用户协议和隐私政策', icon: 'none' });
      return;
    }
    
    if (e.detail.errMsg !== 'getUserInfo:ok') {
      wx.showToast({ title: '授权失败', icon: 'none' });
      return;
    }
    
    app.showLoading('登录中...');
    
    try {
      const loginRes = await new Promise((resolve, reject) => {
        wx.login({
          success: resolve,
          fail: reject
        });
      });
      
      if (!loginRes.code) {
        throw new Error('获取登录凭证失败');
      }
      
      const openid = `wx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const userInfo = e.detail.userInfo;
      
      await app.login(openid);
      
      if (userInfo) {
        await app.request({
          url: '/auth/profile',
          method: 'PUT',
          data: {
            nickname: userInfo.nickName,
            avatar_url: userInfo.avatarUrl
          }
        });
      }
      
      app.hideLoading();
      wx.showToast({ title: '登录成功', icon: 'success' });
      
      setTimeout(() => {
        wx.switchTab({ url: '/pages/index/index' });
      }, 1500);
    } catch (error) {
      app.hideLoading();
      console.error('登录失败:', error);
      wx.showToast({ title: '登录失败，请重试', icon: 'none' });
    }
  },

  showUserAgreement() {
    wx.showModal({
      title: '用户协议',
      content: '欢迎使用康检小程序！\n\n1. 本小程序仅供健康检测指标的记录和管理，不提供医疗诊断服务。\n\n2. 用户应确保上传的数据真实有效。\n\n3. 用户对自己的账号安全负责。\n\n4. 如有健康问题，请咨询专业医生。',
      showCancel: false
    });
  },

  showPrivacyPolicy() {
    wx.showModal({
      title: '隐私政策',
      content: '我们重视您的隐私保护：\n\n1. 您的健康数据仅存储在您的个人账号下。\n\n2. 我们不会将您的数据分享给第三方。\n\n3. 您可以随时删除您的数据。\n\n4. 数据传输采用加密方式保护。\n\n5. 我们会采取合理的安全措施保护您的数据。',
      showCancel: false
    });
  }
});
