const { DataTypes } = require('sequelize');
const sequelize = require('../config/database').sequelize;

const Person = sequelize.define('Person', {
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
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '受检人姓名'
  },
  gender: {
    type: DataTypes.TINYINT,
    allowNull: true,
    comment: '性别：1-男，2-女'
  },
  birth_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    comment: '出生日期'
  },
  id_card: {
    type: DataTypes.STRING(18),
    allowNull: true,
    comment: '身份证号'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: '联系电话'
  },
  relationship: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: '与用户关系：self-本人，parent-父母，spouse-配偶，child-子女，other-其他'
  },
  is_default: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否默认受检人'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态：1-正常，0-删除'
  }
}, {
  tableName: 'persons',
  comment: '受检人表'
});

module.exports = Person;
