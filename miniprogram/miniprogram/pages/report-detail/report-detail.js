const app = getApp();

Page({
  data: {
    report: {
      person: {},
      indicators: []
    },
    reportImages: [],
    groupedIndicators: [],
    totalIndicators: 0,
    abnormalCount: 0,
    normalCount: 0,
    filterType: 'all',
    filterText: '全部'
  },

  onLoad(options) {
    if (options.id) {
      this.loadReportDetail(options.id);
    }
  },

  async loadReportDetail(id) {
    app.showLoading('加载中...');
    
    try {
      const res = await app.request({
        url: `/reports/${id}`,
        method: 'GET'
      });
      
      app.hideLoading();
      
      if (res.code === 200) {
        const report = res.data;
        const indicators = report.indicators || [];
        
        let reportImages = [];
        if (report.report_images) {
          try {
            reportImages = JSON.parse(report.report_images);
          } catch (e) {
            reportImages = [];
          }
        }
        
        const groupedIndicators = this.groupIndicatorsByCategory(indicators);
        const abnormalCount = indicators.filter(i => i.is_abnormal).length;
        
        this.setData({
          report,
          reportImages,
          groupedIndicators,
          totalIndicators: indicators.length,
          abnormalCount,
          normalCount: indicators.length - abnormalCount
        });
      }
    } catch (error) {
      app.hideLoading();
      console.error('加载报告详情失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  groupIndicatorsByCategory(indicators) {
    const groups = {};
    
    indicators.forEach(ind => {
      const categoryId = ind.category_id || 0;
      const categoryName = ind.category ? ind.category.category_name : '其他';
      
      if (!groups[categoryId]) {
        groups[categoryId] = {
          category_id: categoryId,
          category_name: categoryName,
          indicators: []
        };
      }
      
      groups[categoryId].indicators.push(ind);
    });
    
    return Object.values(groups);
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    wx.previewImage({
      current: url,
      urls: this.data.reportImages
    });
  },

  filterIndicators() {
    wx.showActionSheet({
      itemList: ['全部', '仅异常', '仅正常'],
      success: (res) => {
        const filterTypes = ['all', 'abnormal', 'normal'];
        const filterTexts = ['全部', '仅异常', '仅正常'];
        
        this.setData({
          filterType: filterTypes[res.tapIndex],
          filterText: filterTexts[res.tapIndex]
        });
        
        this.applyFilter();
      }
    });
  },

  applyFilter() {
    const { filterType, report } = this.data;
    let indicators = report.indicators || [];
    
    if (filterType === 'abnormal') {
      indicators = indicators.filter(i => i.is_abnormal);
    } else if (filterType === 'normal') {
      indicators = indicators.filter(i => !i.is_abnormal);
    }
    
    const groupedIndicators = this.groupIndicatorsByCategory(indicators);
    this.setData({ groupedIndicators });
  },

  goToTrend(e) {
    const name = e.currentTarget.dataset.name;
    wx.switchTab({
      url: '/pages/trend/trend',
      success: () => {
        setTimeout(() => {
          const pages = getCurrentPages();
          const trendPage = pages.find(p => p.route === 'pages/trend/trend');
          if (trendPage) {
            trendPage.setData({ keyword: name });
            trendPage.searchIndicator();
          }
        }, 500);
      }
    });
  },

  editReport() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  deleteReport() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这份报告吗？删除后无法恢复。',
      confirmColor: '#f44336',
      success: async (res) => {
        if (res.confirm) {
          app.showLoading('删除中...');
          
          try {
            const result = await app.request({
              url: `/reports/${this.data.report.id}`,
              method: 'DELETE'
            });
            
            app.hideLoading();
            
            if (result.code === 200) {
              wx.showToast({ title: '删除成功', icon: 'success' });
              setTimeout(() => {
                wx.navigateBack();
              }, 1500);
            }
          } catch (error) {
            app.hideLoading();
            wx.showToast({ title: '删除失败', icon: 'none' });
          }
        }
      }
    });
  },

  exportReport() {
    wx.showActionSheet({
      itemList: ['导出为PDF', '导出为Excel'],
      success: async (res) => {
        app.showLoading('导出中...');
        
        try {
          const url = res.tapIndex === 0 
            ? `/export/report/${this.data.report.id}/pdf`
            : `/export/report/${this.data.report.id}/excel`;
          
          const result = await app.request({
            url,
            method: 'POST'
          });
          
          app.hideLoading();
          
          if (result.code === 200) {
            wx.showToast({ title: '导出成功', icon: 'success' });
          }
        } catch (error) {
          app.hideLoading();
          wx.showToast({ title: '导出失败', icon: 'none' });
        }
      }
    });
  }
});
