const { DataTypes } = require('sequelize');
const sequelize = require('../config/database').sequelize;

const IndicatorCategory = sequelize.define('IndicatorCategory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  category_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '分类名称'
  },
  category_code: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true,
    comment: '分类代码'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '分类描述'
  },
  icon: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '图标'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '排序'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态：1-启用，0-禁用'
  }
}, {
  tableName: 'indicator_categories',
  comment: '指标分类表'
});

module.exports = IndicatorCategory;
