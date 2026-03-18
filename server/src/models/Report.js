const { DataTypes } = require('sequelize');
const sequelize = require('../config/database').sequelize;

const Report = sequelize.define('Report', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '所属用户ID'
  },
  person_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '受检人ID'
  },
  report_no: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '报告编号'
  },
  report_type: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '报告类型：daily-日常检查，disease-病程检查'
  },
  exam_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: '检测日期'
  },
  exam_org: {
    type: DataTypes.STRING(200),
    allowNull: true,
    comment: '检测机构'
  },
  exam_dept: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '检测科室'
  },
  disease_name: {
    type: DataTypes.STRING(200),
    allowNull: true,
    comment: '疾病名称（病程检查）'
  },
  hospitalization_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    comment: '住院时间（病程检查）'
  },
  disease_stage: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '病程阶段（病程检查）'
  },
  report_images: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '报告图片JSON数组'
  },
  report_file_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '报告文件URL'
  },
  ocr_status: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: 'OCR状态：0-待识别，1-识别中，2-识别成功，3-识别失败'
  },
  ocr_raw_result: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'OCR原始识别结果'
  },
  remark: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '备注'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态：1-正常，0-删除'
  }
}, {
  tableName: 'reports',
  comment: '检测报告表'
});

module.exports = Report;
