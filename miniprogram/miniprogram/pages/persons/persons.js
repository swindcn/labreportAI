const app = getApp();

Page({
  data: {
    persons: [],
    loading: false
  },

  onLoad() {
    this.loadPersons();
  },

  onShow() {
    this.loadPersons();
  },

  async loadPersons() {
    this.setData({ loading: true });
    
    try {
      const res = await app.request({
        url: '/persons',
        method: 'GET'
      });
      
      if (res.code === 200) {
        this.setData({ persons: res.data || [] });
      }
    } catch (error) {
      console.error('加载受检人失败:', error);
    } finally {
      this.setData({ loading: false });
    }
  },

  calculateAge(birthDate) {
    if (!birthDate) return '';
    const birth = new Date(birthDate);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const monthDiff = now.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  },

  getRelationText(relationship) {
    const map = {
      'self': '本人',
      'parent': '父母',
      'spouse': '配偶',
      'child': '子女',
      'other': '其他'
    };
    return map[relationship] || '';
  },

  selectPerson(e) {
    const item = e.currentTarget.dataset.item;
    app.setCurrentPerson(item);
    wx.showToast({ title: '已选择', icon: 'success' });
    setTimeout(() => {
      wx.switchTab({ url: '/pages/index/index' });
    }, 1000);
  },

  addPerson() {
    wx.navigateTo({ url: '/pages/person-detail/person-detail' });
  },

  editPerson(e) {
    const item = e.currentTarget.dataset.item;
    wx.navigateTo({ url: `/pages/person-detail/person-detail?id=${item.id}` });
  },

  deletePerson(e) {
    const item = e.currentTarget.dataset.item;
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除受检人"${item.name}"吗？删除后该受检人的所有报告数据将无法恢复。`,
      confirmColor: '#f44336',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await app.request({
              url: `/persons/${item.id}`,
              method: 'DELETE'
            });
            
            if (result.code === 200) {
              wx.showToast({ title: '删除成功', icon: 'success' });
              this.loadPersons();
              
              const currentPerson = app.getCurrentPerson();
              if (currentPerson && currentPerson.id === item.id) {
                app.setCurrentPerson(null);
              }
            }
          } catch (error) {
            wx.showToast({ title: '删除失败', icon: 'none' });
          }
        }
      }
    });
  }
});
