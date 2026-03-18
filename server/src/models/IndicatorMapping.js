const { DataTypes } = require('sequelize');
const sequelize = require('../config/database').sequelize;

const IndicatorMapping = sequelize.define('IndicatorMapping', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '分类ID'
  },
  indicator_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '指标名称'
  },
  indicator_abbr: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '指标缩写'
  },
  indicator_aliases: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '指标别名JSON数组'
  },
  default_unit: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '默认单位'
  },
  default_ref_min: {
    type: DataTypes.DECIMAL(15, 4),
    allowNull: true,
    comment: '默认参考最小值'
  },
  default_ref_max: {
    type: DataTypes.DECIMAL(15, 4),
    allowNull: true,
    comment: '默认参考最大值'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '指标说明'
  },
  abnormal_tips: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '异常提示'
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
  tableName: 'indicator_mappings',
  comment: '指标映射表'
});

module.exports = IndicatorMapping;
