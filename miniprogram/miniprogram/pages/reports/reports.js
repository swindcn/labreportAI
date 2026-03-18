const app = getApp();

Page({
  data: {
    reports: [],
    persons: [{ id: null, name: '全部受检人' }],
    personIndex: 0,
    typeOptions: [
      { value: '', label: '全部类型' },
      { value: 'daily', label: '日常检查' },
      { value: 'disease', label: '病程检查' }
    ],
    typeIndex: 0,
    dateRangeText: '',
    startDate: '',
    endDate: '',
    page: 1,
    pageSize: 10,
    hasMore: true,
    loading: false
  },

  onLoad(options) {
    this.loadPersons().then(() => {
      this.loadReports();
    });
  },

  onShow() {
    this.loadReports();
  },

  async loadPersons() {
    try {
      const res = await app.request({
        url: '/persons',
        method: 'GET'
      });
      
      if (res.code === 200) {
        const persons = [{ id: null, name: '全部受检人' }, ...res.data];
        this.setData({ persons });
      }
    } catch (error) {
      console.error('加载受检人失败:', error);
    }
  },

  async loadReports(append = false) {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    const { personIndex, persons, typeIndex, typeOptions, startDate, endDate, page, pageSize } = this.data;
    const personId = persons[personIndex].id;
    const reportType = typeOptions[typeIndex].value;
    
    try {
      const res = await app.request({
        url: '/reports',
        method: 'GET',
        data: {
          person_id: personId || undefined,
          report_type: reportType || undefined,
          start_date: startDate || undefined,
          end_date: endDate || undefined,
          page,
          pageSize
        }
      });
      
      if (res.code === 200) {
        const reports = res.data.list.map(report => ({
          ...report,
          abnormalCount: report.indicators.filter(i => i.is_abnormal).length
        }));
        
        this.setData({
          reports: append ? [...this.data.reports, ...reports] : reports,
          hasMore: reports.length === pageSize
        });
      }
    } catch (error) {
      console.error('加载报告失败:', error);
    } finally {
      this.setData({ loading: false });
    }
  },

  onPersonChange(e) {
    this.setData({ personIndex: e.detail.value, page: 1 });
    this.loadReports();
  },

  onTypeChange(e) {
    this.setData({ typeIndex: e.detail.value, page: 1 });
    this.loadReports();
  },

  showDatePicker() {
    wx.showActionSheet({
      itemList: ['最近一周', '最近一月', '最近三月', '最近一年', '自定义', '清除筛选'],
      success: (res) => {
        const now = new Date();
        let startDate = '';
        
        switch (res.tapIndex) {
          case 0:
            startDate = app.formatDate(new Date(now - 7 * 24 * 60 * 60 * 1000));
            break;
          case 1:
            startDate = app.formatDate(new Date(now.setMonth(now.getMonth() - 1)));
            break;
          case 2:
            startDate = app.formatDate(new Date(now.setMonth(now.getMonth() - 3)));
            break;
          case 3:
            startDate = app.formatDate(new Date(now.setFullYear(now.getFullYear() - 1)));
            break;
          case 4:
            this.showCustomDatePicker();
            return;
          case 5:
            this.setData({
              startDate: '',
              endDate: '',
              dateRangeText: '',
              page: 1
            });
            this.loadReports();
            return;
        }
        
        const endDate = app.formatDate(new Date());
        const dateRangeText = `${startDate} 至 ${endDate}`;
        
        this.setData({ startDate, endDate, dateRangeText, page: 1 });
        this.loadReports();
      }
    });
  },

  showCustomDatePicker() {
    wx.showModal({
      title: '自定义时间',
      editable: true,
      placeholderText: '请输入开始日期（YYYY-MM-DD）',
      success: (res) => {
        if (res.confirm && res.content) {
          const startDate = res.content;
          const endDate = app.formatDate(new Date());
          this.setData({
            startDate,
            endDate,
            dateRangeText: `${startDate} 至 ${endDate}`,
            page: 1
          });
          this.loadReports();
        }
      }
    });
  },

  loadMore() {
    if (!this.data.hasMore || this.data.loading) return;
    
    this.setData({ page: this.data.page + 1 });
    this.loadReports(true);
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/report-detail/report-detail?id=${id}` });
  },

  goToUpload() {
    wx.navigateTo({ url: '/pages/upload/upload' });
  },

  onPullDownRefresh() {
    this.setData({ page: 1 });
    this.loadReports().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    this.loadMore();
  }
});
