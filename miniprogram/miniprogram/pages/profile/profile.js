const app = getApp();

Page({
  data: {
    userInfo: null,
    isLoggedIn: false,
    personCount: 0,
    reportCount: 0,
    abnormalCount: 0
  },

  onLoad() {
    this.checkLogin();
  },

  onShow() {
    this.loadStats();
  },

  checkLogin() {
    const isLoggedIn = app.isLoggedIn();
    const userInfo = app.globalData.userInfo;
    
    this.setData({
      isLoggedIn,
      userInfo
    });
  },

  async loadStats() {
    if (!app.isLoggedIn()) return;
    
    try {
      const [personsRes, reportsRes, abnormalRes] = await Promise.all([
        app.request({ url: '/persons', method: 'GET' }),
        app.request({ url: '/reports', method: 'GET', data: { pageSize: 1 } }),
        app.request({ url: '/indicators/abnormal', method: 'GET', data: { pageSize: 1 } })
      ]);
      
      this.setData({
        personCount: personsRes.code === 200 ? personsRes.data.length : 0,
        reportCount: reportsRes.code === 200 ? reportsRes.data.total : 0,
        abnormalCount: abnormalRes.code === 200 ? abnormalRes.data.total : 0
      });
    } catch (error) {
      console.error('加载统计数据失败:', error);
    }
  },

  goToPersons() {
    wx.navigateTo({ url: '/pages/persons/persons' });
  },

  goToReports() {
    wx.switchTab({ url: '/pages/reports/reports' });
  },

  goToAbnormal() {
    wx.navigateTo({ url: '/pages/reports/reports?filter=abnormal' });
  },

  goToLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  exportData() {
    wx.showActionSheet({
      itemList: ['导出异常指标（Excel）', '导出报告（PDF）'],
      success: async (res) => {
        app.showLoading('导出中...');
        
        try {
          let downloadUrl = '';
          
          if (res.tapIndex === 0) {
            const result = await app.request({
              url: '/export/indicators',
              method: 'POST'
            });
            downloadUrl = result.data?.url;
          } else {
            wx.showToast({ title: '请先选择报告', icon: 'none' });
            return;
          }
          
          app.hideLoading();
          
          if (downloadUrl) {
            wx.showToast({ title: '导出成功', icon: 'success' });
          }
        } catch (error) {
          app.hideLoading();
          wx.showToast({ title: '导出失败', icon: 'none' });
        }
      }
    });
  },

  showAbout() {
    wx.showModal({
      title: '关于康检',
      content: '康检是一款健康检测指标智能管理小程序，帮助您记录、分析和管理健康检测指标。\n\n版本：1.0.0\n\n本工具仅用于指标记录，医疗建议请咨询专业医生。',
      showCancel: false
    });
  },

  showPrivacy() {
    wx.showModal({
      title: '隐私政策',
      content: '我们重视您的隐私保护：\n\n1. 您的健康数据仅存储在您的个人账号下\n2. 我们不会将您的数据分享给第三方\n3. 您可以随时删除您的数据\n4. 数据传输采用加密方式保护',
      showCancel: false
    });
  },

  clearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确定要清除缓存吗？这不会删除您的数据。',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.clearStorageSync();
            wx.showToast({ title: '清除成功', icon: 'success' });
          } catch (error) {
            wx.showToast({ title: '清除失败', icon: 'none' });
          }
        }
      }
    });
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.logout();
          this.setData({
            isLoggedIn: false,
            userInfo: null,
            personCount: 0,
            reportCount: 0,
            abnormalCount: 0
          });
          wx.showToast({ title: '已退出登录', icon: 'success' });
        }
      }
    });
  }
});
