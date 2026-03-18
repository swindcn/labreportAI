App({
  globalData: {
    userInfo: null,
    openid: null,
    token: null,
    currentPerson: null,
    apiBaseUrl: 'http://localhost:3000/api',
    cloudEnvId: null
  },

  onLaunch() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    const currentPerson = wx.getStorageSync('currentPerson');
    
    if (token) {
      this.globalData.token = token;
    }
    
    if (userInfo) {
      this.globalData.userInfo = userInfo;
    }
    
    if (currentPerson) {
      this.globalData.currentPerson = currentPerson;
    }
    
    this.checkLoginStatus();
  },

  checkLoginStatus() {
    return new Promise((resolve, reject) => {
      const token = this.globalData.token;
      
      if (!token) {
        resolve(false);
        return;
      }
      
      this.request({
        url: '/auth/profile',
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.globalData.userInfo = res.data;
          wx.setStorageSync('userInfo', res.data);
          resolve(true);
        } else {
          this.logout();
          resolve(false);
        }
      }).catch(err => {
        this.logout();
        resolve(false);
      });
    });
  },

  isLoggedIn() {
    return !!(this.globalData.token && this.globalData.userInfo);
  },

  login(openid) {
    return new Promise((resolve, reject) => {
      this.request({
        url: '/auth/login',
        method: 'POST',
        data: { openid }
      }).then(res => {
        if (res.code === 200) {
          this.globalData.token = res.data.token;
          this.globalData.userInfo = res.data.user;
          wx.setStorageSync('token', res.data.token);
          wx.setStorageSync('userInfo', res.data.user);
          resolve(res.data);
        } else {
          reject(new Error(res.message));
        }
      }).catch(reject);
    });
  },

  logout() {
    this.globalData.token = null;
    this.globalData.userInfo = null;
    this.globalData.currentPerson = null;
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('currentPerson');
  },

  request(options) {
    return new Promise((resolve, reject) => {
      const header = {
        'Content-Type': 'application/json',
        ...options.header
      };
      
      if (this.globalData.token) {
        header['Authorization'] = `Bearer ${this.globalData.token}`;
      }
      
      wx.request({
        url: this.globalData.apiBaseUrl + options.url,
        method: options.method || 'GET',
        data: options.data,
        header,
        success: (res) => {
          if (res.statusCode === 401) {
            this.logout();
            wx.navigateTo({ url: '/pages/login/login' });
            reject(new Error('登录已过期'));
          } else {
            resolve(res.data);
          }
        },
        fail: (err) => {
          console.error('请求失败:', err);
          reject(err);
        }
      });
    });
  },

  uploadFile(filePath, formData = {}) {
    return new Promise((resolve, reject) => {
      const header = {};
      
      if (this.globalData.token) {
        header['Authorization'] = `Bearer ${this.globalData.token}`;
      }
      
      wx.uploadFile({
        url: this.globalData.apiBaseUrl + '/upload/image',
        filePath,
        name: 'file',
        formData,
        header,
        success: (res) => {
          const data = JSON.parse(res.data);
          if (data.code === 200) {
            resolve(data.data);
          } else {
            reject(new Error(data.message));
          }
        },
        fail: reject
      });
    });
  },

  getCurrentPerson() {
    return this.globalData.currentPerson;
  },

  setCurrentPerson(person) {
    this.globalData.currentPerson = person;
    wx.setStorageSync('currentPerson', person);
  },

  formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  showLoading(title = '加载中...') {
    wx.showLoading({ title, mask: true });
  },

  hideLoading() {
    wx.hideLoading();
  },

  showToast(title, icon = 'none') {
    wx.showToast({ title, icon });
  }
});
