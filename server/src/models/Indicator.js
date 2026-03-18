const { DataTypes } = require('sequelize');
const sequelize = require('../config/database').sequelize;

const Indicator = sequelize.define('Indicator', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  report_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '报告ID'
  },
  person_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '受检人ID'
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '指标分类ID'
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
  indicator_value: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '检测值'
  },
  indicator_unit: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '单位'
  },
  ref_min: {
    type: DataTypes.DECIMAL(15, 4),
    allowNull: true,
    comment: '参考范围最小值'
  },
  ref_max: {
    type: DataTypes.DECIMAL(15, 4),
    allowNull: true,
    comment: '参考范围最大值'
  },
  ref_range_text: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '参考范围文本'
  },
  status: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: '状态：normal-正常，high-偏高，low-偏低'
  },
  is_abnormal: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否异常'
  },
  exam_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    comment: '检测日期'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '排序'
  },
  remark: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '备注'
  }
}, {
  tableName: 'indicators',
  comment: '检测指标表'
});

module.exports = Indicator;
