const app = getApp();

Page({
  data: {
    keyword: '',
    persons: [{ id: null, name: '全部受检人' }],
    personIndex: 0,
    categories: [{ id: null, category_name: '全部分类' }],
    categoryIndex: 0,
    indicatorList: [],
    currentIndicator: null,
    trendData: [],
    latestValue: '',
    refRange: '',
    trendDirection: '',
    trendText: '',
    hasAbnormal: false,
    loading: false
  },

  onLoad() {
    this.loadPersons();
    this.loadCategories();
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

  async loadCategories() {
    try {
      const res = await app.request({
        url: '/categories',
        method: 'GET'
      });
      
      if (res.code === 200) {
        const categories = [{ id: null, category_name: '全部分类' }, ...res.data];
        this.setData({ categories });
      }
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  async searchIndicator() {
    if (!this.data.keyword.trim()) {
      wx.showToast({ title: '请输入指标名称', icon: 'none' });
      return;
    }
    
    this.setData({ loading: true });
    
    try {
      const res = await app.request({
        url: '/indicators/mapping',
        method: 'GET',
        data: { keyword: this.data.keyword }
      });
      
      if (res.code === 200 && res.data) {
        const indicatorList = Array.isArray(res.data) ? res.data : [res.data];
        this.setData({ indicatorList });
        
        if (indicatorList.length === 0) {
          wx.showToast({ title: '未找到匹配的指标', icon: 'none' });
        }
      }
    } catch (error) {
      console.error('搜索指标失败:', error);
      wx.showToast({ title: '搜索失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  onPersonChange(e) {
    this.setData({ personIndex: e.detail.value });
    if (this.data.currentIndicator) {
      this.loadTrendData();
    }
  },

  onCategoryChange(e) {
    this.setData({ categoryIndex: e.detail.value });
  },

  selectIndicator(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({ currentIndicator: item });
    this.loadTrendData();
  },

  async loadTrendData() {
    const { currentIndicator, persons, personIndex } = this.data;
    if (!currentIndicator) return;
    
    this.setData({ loading: true });
    
    try {
      const res = await app.request({
        url: '/indicators/trend',
        method: 'GET',
        data: {
          indicator_name: currentIndicator.indicator_name,
          person_id: persons[personIndex].id || undefined
        }
      });
      
      if (res.code === 200) {
        const trendData = res.data || [];
        const hasAbnormal = trendData.some(item => item.is_abnormal);
        
        this.setData({
          trendData,
          hasAbnormal,
          latestValue: trendData.length > 0 ? trendData[trendData.length - 1].indicator_value : '',
          refRange: currentIndicator.ref_min && currentIndicator.ref_max 
            ? `${currentIndicator.ref_min} - ${currentIndicator.ref_max}` 
            : '未设置'
        });
        
        this.calculateTrend();
        this.drawChart();
      }
    } catch (error) {
      console.error('加载趋势数据失败:', error);
    } finally {
      this.setData({ loading: false });
    }
  },

  calculateTrend() {
    const { trendData } = this.data;
    if (trendData.length < 2) {
      this.setData({ trendDirection: 'stable', trendText: '数据不足' });
      return;
    }
    
    const lastTwo = trendData.slice(-2);
    const diff = parseFloat(lastTwo[1].indicator_value) - parseFloat(lastTwo[0].indicator_value);
    
    if (Math.abs(diff) < 0.01) {
      this.setData({ trendDirection: 'stable', trendText: '基本稳定' });
    } else if (diff > 0) {
      this.setData({ trendDirection: 'up', trendText: '呈上升趋势' });
    } else {
      this.setData({ trendDirection: 'down', trendText: '呈下降趋势' });
    }
  },

  drawChart() {
    const { trendData, currentIndicator } = this.data;
    if (trendData.length === 0) return;
    
    const ctx = wx.createCanvasContext('trendChart', this);
    const query = wx.createSelectorQuery().in(this);
    
    query.select('.trend-chart').boundingClientRect(rect => {
      if (!rect) return;
      
      const width = rect.width;
      const height = rect.height;
      const padding = 40;
      const chartWidth = width - padding * 2;
      const chartHeight = height - padding * 2;
      
      const values = trendData.map(d => parseFloat(d.indicator_value) || 0);
      const minVal = Math.min(...values, currentIndicator.ref_min || Infinity) * 0.9;
      const maxVal = Math.max(...values, currentIndicator.ref_max || -Infinity) * 1.1;
      const range = maxVal - minVal || 1;
      
      ctx.setFillStyle('#f9f9f9');
      ctx.fillRect(0, 0, width, height);
      
      if (currentIndicator.ref_min && currentIndicator.ref_max) {
        const refMinY = padding + chartHeight - ((currentIndicator.ref_min - minVal) / range) * chartHeight;
        const refMaxY = padding + chartHeight - ((currentIndicator.ref_max - minVal) / range) * chartHeight;
        
        ctx.setFillStyle('rgba(76, 175, 80, 0.1)');
        ctx.fillRect(padding, refMaxY, chartWidth, refMinY - refMaxY);
        
        ctx.setStrokeStyle('#4caf50');
        ctx.setLineWidth(1);
        ctx.setLineDash([5, 5]);
        
        ctx.beginPath();
        ctx.moveTo(padding, refMinY);
        ctx.lineTo(width - padding, refMinY);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(padding, refMaxY);
        ctx.lineTo(width - padding, refMaxY);
        ctx.stroke();
        
        ctx.setLineDash([]);
      }
      
      ctx.setStrokeStyle('#4A90D9');
      ctx.setLineWidth(2);
      ctx.beginPath();
      
      trendData.forEach((item, index) => {
        const x = padding + (index / (trendData.length - 1 || 1)) * chartWidth;
        const y = padding + chartHeight - ((parseFloat(item.indicator_value) - minVal) / range) * chartHeight;
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      
      ctx.stroke();
      
      trendData.forEach((item, index) => {
        const x = padding + (index / (trendData.length - 1 || 1)) * chartWidth;
        const y = padding + chartHeight - ((parseFloat(item.indicator_value) - minVal) / range) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.setFillStyle(item.is_abnormal ? '#f44336' : '#4A90D9');
        ctx.fill();
      });
      
      ctx.draw();
    }).exec();
  },

  goToReport(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/report-detail/report-detail?id=${id}` });
  },

  onChartTouchStart(e) {
    
  },

  onChartTouchMove(e) {
    
  }
});
