const app = getApp();

Page({
  data: {
    id: null,
    name: '',
    gender: null,
    genderIndex: 0,
    genderOptions: [
      { value: null, label: '请选择' },
      { value: 1, label: '男' },
      { value: 2, label: '女' }
    ],
    birthDate: '',
    idCard: '',
    phone: '',
    relationship: null,
    relationIndex: 0,
    relationOptions: [
      { value: null, label: '请选择' },
      { value: 'self', label: '本人' },
      { value: 'parent', label: '父母' },
      { value: 'spouse', label: '配偶' },
      { value: 'child', label: '子女' },
      { value: 'other', label: '其他' }
    ],
    isDefault: false,
    submitting: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ id: options.id });
      this.loadPersonDetail(options.id);
    }
  },

  async loadPersonDetail(id) {
    app.showLoading('加载中...');
    
    try {
      const res = await app.request({
        url: `/persons/${id}`,
        method: 'GET'
      });
      
      app.hideLoading();
      
      if (res.code === 200) {
        const person = res.data;
        const genderIndex = this.data.genderOptions.findIndex(o => o.value === person.gender);
        const relationIndex = this.data.relationOptions.findIndex(o => o.value === person.relationship);
        
        this.setData({
          name: person.name,
          gender: person.gender,
          genderIndex: genderIndex >= 0 ? genderIndex : 0,
          birthDate: person.birth_date || '',
          idCard: person.id_card || '',
          phone: person.phone || '',
          relationship: person.relationship,
          relationIndex: relationIndex >= 0 ? relationIndex : 0,
          isDefault: person.is_default
        });
      }
    } catch (error) {
      app.hideLoading();
      console.error('加载受检人详情失败:', error);
    }
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  onGenderChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      genderIndex: index,
      gender: this.data.genderOptions[index].value
    });
  },

  onBirthDateChange(e) {
    this.setData({ birthDate: e.detail.value });
  },

  onIdCardInput(e) {
    this.setData({ idCard: e.detail.value });
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  onRelationChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      relationIndex: index,
      relationship: this.data.relationOptions[index].value
    });
  },

  onDefaultChange(e) {
    this.setData({ isDefault: e.detail.value });
  },

  async submit() {
    if (!this.data.name.trim()) {
      wx.showToast({ title: '请输入姓名', icon: 'none' });
      return;
    }
    
    this.setData({ submitting: true });
    app.showLoading('保存中...');
    
    try {
      const data = {
        name: this.data.name,
        gender: this.data.gender,
        birth_date: this.data.birthDate || null,
        id_card: this.data.idCard || null,
        phone: this.data.phone || null,
        relationship: this.data.relationship,
        is_default: this.data.isDefault
      };
      
      const res = await app.request({
        url: this.data.id ? `/persons/${this.data.id}` : '/persons',
        method: this.data.id ? 'PUT' : 'POST',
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
      console.error('保存受检人失败:', error);
      wx.showToast({ title: '保存失败', icon: 'none' });
    } finally {
      this.setData({ submitting: false });
    }
  }
});
