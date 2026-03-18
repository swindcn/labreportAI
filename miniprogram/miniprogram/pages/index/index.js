const app = getApp();

Page({
  data: {
    currentPerson: null,
    abnormalIndicators: [],
    recentReports: [],
    categories: [],
    relationshipText: ''
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    await this.loadCurrentPerson();
    await this.loadAbnormalIndicators();
    await this.loadRecentReports();
    await this.loadCategories();
  },

  async loadCurrentPerson() {
    let person = app.getCurrentPerson();
    
    if (!person) {
      try {
        const res = await app.request({
          url: '/persons',
          method: 'GET'
        });
        
        if (res.code === 200 && res.data && res.data.length > 0) {
          person = res.data.find(p => p.is_default) || res.data[0];
          app.setCurrentPerson(person);
        }
      } catch (error) {
        console.error('加载受检人失败:', error);
      }
    }
    
    this.setData({
      currentPerson: person,
      relationshipText: this.getRelationshipText(person?.relationship)
    });
  },

  getRelationshipText(relationship) {
    const map = {
      'self': '本人',
      'parent': '父母',
      'spouse': '配偶',
      'child': '子女',
      'other': '其他'
    };
    return map[relationship] || '';
  },

  async loadAbnormalIndicators() {
    const person = app.getCurrentPerson();
    if (!person) {
      this.setData({ abnormalIndicators: [] });
      return;
    }
    
    try {
      const res = await app.request({
        url: '/indicators/abnormal',
        method: 'GET',
        data: {
          person_id: person.id,
          pageSize: 5
        }
      });
      
      if (res.code === 200) {
        this.setData({ abnormalIndicators: res.data.list || [] });
      }
    } catch (error) {
      console.error('加载异常指标失败:', error);
    }
  },

  async loadRecentReports() {
    const person = app.getCurrentPerson();
    if (!person) {
      this.setData({ recentReports: [] });
      return;
    }
    
    try {
      const res = await app.request({
        url: '/reports',
        method: 'GET',
        data: {
          person_id: person.id,
          pageSize: 3
        }
      });
      
      if (res.code === 200) {
        this.setData({ recentReports: res.data.list || [] });
      }
    } catch (error) {
      console.error('加载最近报告失败:', error);
    }
  },

  async loadCategories() {
    try {
      const res = await app.request({
        url: '/categories',
        method: 'GET'
      });
      
      if (res.code === 200) {
        const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336', '#00BCD4', '#795548', '#607D8B', '#E91E63', '#3F51B5'];
        const categories = (res.data || []).map((cat, index) => ({
          ...cat,
          color: colors[index % colors.length]
        }));
        this.setData({ categories });
      }
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  },

  switchPerson() {
    wx.navigateTo({ url: '/pages/persons/persons' });
  },

  goToUpload() {
    if (!this.data.currentPerson) {
      wx.showToast({ title: '请先添加受检人', icon: 'none' });
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/persons/persons' });
      }, 1500);
      return;
    }
    wx.navigateTo({ url: '/pages/upload/upload' });
  },

  goToReports() {
    wx.switchTab({ url: '/pages/reports/reports' });
  },

  goToTrend() {
    wx.switchTab({ url: '/pages/trend/trend' });
  },

  goToPersons() {
    wx.navigateTo({ url: '/pages/persons/persons' });
  },

  goToAbnormal() {
    wx.navigateTo({ url: '/pages/reports/reports?filter=abnormal' });
  },

  goToReportDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/report-detail/report-detail?id=${id}` });
  },

  goToIndicatorDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/trend/trend?indicator_id=${id}` });
  },

  goToCategory(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/reports/reports?category_id=${id}` });
  },

  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh();
    });
  }
});
