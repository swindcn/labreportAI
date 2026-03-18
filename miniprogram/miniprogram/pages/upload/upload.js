const app = getApp();

Page({
  data: {
    images: [],
    showForm: false,
    examDate: '',
    examOrg: '',
    reportType: 'daily',
    reportTypeIndex: 0,
    reportTypes: [
      { value: 'daily', label: '日常检查' },
      { value: 'disease', label: '病程检查' }
    ],
    diseaseName: '',
    hospitalizationDate: '',
    diseaseStage: '',
    indicators: [],
    ocrStatus: '',
    submitting: false
  },

  onLoad() {
    const today = app.formatDate(new Date());
    this.setData({ examDate: today });
  },

  takePhoto() {
    wx.chooseMedia({
      count: 9,
      mediaType: ['image'],
      sourceType: ['camera'],
      success: (res) => {
        const images = res.tempFiles.map(file => file.tempFilePath);
        this.setData({
          images: [...this.data.images, ...images],
          showForm: true
        });
        this.startOCR();
      }
    });
  },

  chooseFromAlbum() {
    wx.chooseMedia({
      count: 9,
      mediaType: ['image'],
      sourceType: ['album'],
      success: (res) => {
        const images = res.tempFiles.map(file => file.tempFilePath);
        this.setData({
          images: [...this.data.images, ...images],
          showForm: true
        });
        this.startOCR();
      }
    });
  },

  addMoreImages() {
    wx.chooseMedia({
      count: 9 - this.data.images.length,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const images = res.tempFiles.map(file => file.tempFilePath);
        this.setData({
          images: [...this.data.images, ...images]
        });
      }
    });
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    wx.previewImage({
      current: url,
      urls: this.data.images
    });
  },

  removeImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = [...this.data.images];
    images.splice(index, 1);
    this.setData({
      images,
      showForm: images.length > 0
    });
  },

  async startOCR() {
    if (this.data.images.length === 0) return;
    
    this.setData({ ocrStatus: 'processing' });
    
    try {
      const uploadPromises = this.data.images.map(img => app.uploadFile(img));
      const uploadResults = await Promise.all(uploadPromises);
      
      const imageUrls = uploadResults.map(r => r.url);
      
      const res = await app.request({
        url: '/reports/ocr',
        method: 'POST',
        data: { images: imageUrls }
      });
      
      if (res.code === 200 && res.data) {
        const indicators = res.data.indicators || [];
        
        if (res.data.reportInfo) {
          this.setData({
            examDate: res.data.reportInfo.examDate || this.data.examDate,
            examOrg: res.data.reportInfo.examOrg || ''
          });
        }
        
        this.setData({
          indicators,
          ocrStatus: 'success'
        });
        
        if (indicators.length === 0) {
          wx.showToast({ title: '未识别到指标，请手动添加', icon: 'none' });
        } else {
          wx.showToast({ title: `识别到${indicators.length}项指标`, icon: 'success' });
        }
      } else {
        this.setData({ ocrStatus: 'failed' });
        wx.showToast({ title: '识别失败，请手动添加', icon: 'none' });
      }
    } catch (error) {
      console.error('OCR识别错误:', error);
      this.setData({ ocrStatus: 'failed' });
      wx.showToast({ title: '识别失败，请手动添加', icon: 'none' });
    }
  },

  onDateChange(e) {
    this.setData({ examDate: e.detail.value });
  },

  onOrgInput(e) {
    this.setData({ examOrg: e.detail.value });
  },

  onTypeChange(e) {
    const index = e.detail.value;
    this.setData({
      reportTypeIndex: index,
      reportType: this.data.reportTypes[index].value
    });
  },

  onDiseaseInput(e) {
    this.setData({ diseaseName: e.detail.value });
  },

  onHospitalizationDateChange(e) {
    this.setData({ hospitalizationDate: e.detail.value });
  },

  onStageInput(e) {
    this.setData({ diseaseStage: e.detail.value });
  },

  onIndicatorNameInput(e) {
    const index = e.currentTarget.dataset.index;
    const indicators = [...this.data.indicators];
    indicators[index].indicator_name = e.detail.value;
    this.setData({ indicators });
  },

  onIndicatorValueInput(e) {
    const index = e.currentTarget.dataset.index;
    const indicators = [...this.data.indicators];
    const value = e.detail.value;
    indicators[index].indicator_value = value;
    
    const numValue = parseFloat(value);
    const refMin = indicators[index].ref_min;
    const refMax = indicators[index].ref_max;
    
    if (!isNaN(numValue)) {
      if (refMin !== null && numValue < refMin) {
        indicators[index].status = 'low';
        indicators[index].is_abnormal = true;
      } else if (refMax !== null && numValue > refMax) {
        indicators[index].status = 'high';
        indicators[index].is_abnormal = true;
      } else {
        indicators[index].status = 'normal';
        indicators[index].is_abnormal = false;
      }
    }
    
    this.setData({ indicators });
  },

  onIndicatorUnitInput(e) {
    const index = e.currentTarget.dataset.index;
    const indicators = [...this.data.indicators];
    indicators[index].indicator_unit = e.detail.value;
    this.setData({ indicators });
  },

  onRefMinInput(e) {
    const index = e.currentTarget.dataset.index;
    const indicators = [...this.data.indicators];
    indicators[index].ref_min = e.detail.value ? parseFloat(e.detail.value) : null;
    this.setData({ indicators });
  },

  onRefMaxInput(e) {
    const index = e.currentTarget.dataset.index;
    const indicators = [...this.data.indicators];
    indicators[index].ref_max = e.detail.value ? parseFloat(e.detail.value) : null;
    this.setData({ indicators });
  },

  addIndicator() {
    const indicators = [...this.data.indicators];
    indicators.push({
      indicator_name: '',
      indicator_abbr: '',
      indicator_value: '',
      indicator_unit: '',
      ref_min: null,
      ref_max: null,
      ref_range_text: '',
      category_id: null,
      category_name: '',
      status: 'normal',
      is_abnormal: false
    });
    this.setData({ indicators, ocrStatus: 'success' });
  },

  deleteIndicator(e) {
    const index = e.currentTarget.dataset.index;
    const indicators = [...this.data.indicators];
    indicators.splice(index, 1);
    this.setData({ indicators });
  },

  resetForm() {
    wx.showModal({
      title: '确认重置',
      content: '确定要重置表单吗？',
      success: (res) => {
        if (res.confirm) {
          const today = app.formatDate(new Date());
          this.setData({
            images: [],
            showForm: false,
            examDate: today,
            examOrg: '',
            reportType: 'daily',
            reportTypeIndex: 0,
            diseaseName: '',
            hospitalizationDate: '',
            diseaseStage: '',
            indicators: [],
            ocrStatus: ''
          });
        }
      }
    });
  },

  async submitReport() {
    if (!this.data.examDate) {
      wx.showToast({ title: '请选择检测日期', icon: 'none' });
      return;
    }
    
    if (this.data.indicators.length === 0) {
      wx.showToast({ title: '请添加至少一项指标', icon: 'none' });
      return;
    }
    
    const currentPerson = app.getCurrentPerson();
    if (!currentPerson) {
      wx.showToast({ title: '请先选择受检人', icon: 'none' });
      return;
    }
    
    this.setData({ submitting: true });
    app.showLoading('保存中...');
    
    try {
      let imageUrls = [];
      if (this.data.images.length > 0) {
        const uploadPromises = this.data.images.map(img => app.uploadFile(img));
        const results = await Promise.all(uploadPromises);
        imageUrls = results.map(r => r.url);
      }
      
      const data = {
        person_id: currentPerson.id,
        exam_date: this.data.examDate,
        exam_org: this.data.examOrg,
        report_type: this.data.reportType,
        disease_name: this.data.diseaseName,
        hospitalization_date: this.data.hospitalizationDate,
        disease_stage: this.data.diseaseStage,
        report_images: imageUrls,
        indicators: this.data.indicators.map(ind => ({
          ...ind,
          ref_range_text: ind.ref_min && ind.ref_max ? `${ind.ref_min}-${ind.ref_max}` : ''
        }))
      };
      
      const res = await app.request({
        url: '/reports',
        method: 'POST',
        data
      });
      
      app.hideLoading();
      
      if (res.code === 200) {
        wx.showToast({ title: '保存成功', icon: 'success' });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({ title: res.message || '保存失败', icon: 'none' });
      }
    } catch (error) {
      app.hideLoading();
      console.error('保存报告错误:', error);
      wx.showToast({ title: '保存失败', icon: 'none' });
    } finally {
      this.setData({ submitting: false });
    }
  }
});
