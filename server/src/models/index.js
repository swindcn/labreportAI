const User = require('./User');
const Person = require('./Person');
const Report = require('./Report');
const Indicator = require('./Indicator');
const IndicatorCategory = require('./IndicatorCategory');
const IndicatorMapping = require('./IndicatorMapping');
const { sequelize } = require('../config/database');

User.hasMany(Person, { foreignKey: 'user_id', as: 'persons' });
Person.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Report, { foreignKey: 'user_id', as: 'reports' });
Report.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Person.hasMany(Report, { foreignKey: 'person_id', as: 'reports' });
Report.belongsTo(Person, { foreignKey: 'person_id', as: 'person' });

Report.hasMany(Indicator, { foreignKey: 'report_id', as: 'indicators' });
Indicator.belongsTo(Report, { foreignKey: 'report_id', as: 'report' });

Person.hasMany(Indicator, { foreignKey: 'person_id', as: 'indicators' });
Indicator.belongsTo(Person, { foreignKey: 'person_id', as: 'person' });

IndicatorCategory.hasMany(Indicator, { foreignKey: 'category_id', as: 'indicators' });
Indicator.belongsTo(IndicatorCategory, { foreignKey: 'category_id', as: 'category' });

IndicatorCategory.hasMany(IndicatorMapping, { foreignKey: 'category_id', as: 'mappings' });
IndicatorMapping.belongsTo(IndicatorCategory, { foreignKey: 'category_id', as: 'category' });

const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log('数据库同步成功');
    
    if (force) {
      await initDefaultData();
    }
  } catch (error) {
    console.error('数据库同步失败:', error);
  }
};

const initDefaultData = async () => {
  const categories = [
    { category_name: '肝功能', category_code: 'liver', description: '肝脏相关功能指标', sort_order: 1 },
    { category_name: '肾功能', category_code: 'kidney', description: '肾脏相关功能指标', sort_order: 2 },
    { category_name: '血常规', category_code: 'blood_routine', description: '血液常规检测指标', sort_order: 3 },
    { category_name: '血糖', category_code: 'blood_sugar', description: '血糖相关指标', sort_order: 4 },
    { category_name: '血脂', category_code: 'blood_lipid', description: '血脂相关指标', sort_order: 5 },
    { category_name: '电解质', category_code: 'electrolyte', description: '电解质相关指标', sort_order: 6 },
    { category_name: '甲状腺功能', category_code: 'thyroid', description: '甲状腺功能指标', sort_order: 7 },
    { category_name: '肿瘤标志物', category_code: 'tumor_marker', description: '肿瘤标志物指标', sort_order: 8 },
    { category_name: '心肌酶谱', category_code: 'cardiac_enzyme', description: '心肌酶谱相关指标', sort_order: 9 },
    { category_name: '尿常规', category_code: 'urine_routine', description: '尿液常规检测指标', sort_order: 10 }
  ];
  
  for (const category of categories) {
    await IndicatorCategory.create(category);
  }
  
  const mappings = [
    { category_id: 1, indicator_name: '总胆红素', indicator_abbr: 'TBIL', default_unit: 'μmol/L', default_ref_min: 3.4, default_ref_max: 17.1 },
    { category_id: 1, indicator_name: '直接胆红素', indicator_abbr: 'DBIL', default_unit: 'μmol/L', default_ref_min: 0, default_ref_max: 6.8 },
    { category_id: 1, indicator_name: '间接胆红素', indicator_abbr: 'IBIL', default_unit: 'μmol/L', default_ref_min: 3.4, default_ref_max: 10.3 },
    { category_id: 1, indicator_name: '丙氨酸氨基转移酶', indicator_abbr: 'ALT', indicator_aliases: JSON.stringify(['谷丙转氨酶']), default_unit: 'U/L', default_ref_min: 0, default_ref_max: 40 },
    { category_id: 1, indicator_name: '天门冬氨酸氨基转移酶', indicator_abbr: 'AST', indicator_aliases: JSON.stringify(['谷草转氨酶']), default_unit: 'U/L', default_ref_min: 0, default_ref_max: 40 },
    { category_id: 1, indicator_name: 'γ-谷氨酰转肽酶', indicator_abbr: 'GGT', default_unit: 'U/L', default_ref_min: 0, default_ref_max: 50 },
    { category_id: 1, indicator_name: '碱性磷酸酶', indicator_abbr: 'ALP', default_unit: 'U/L', default_ref_min: 45, default_ref_max: 125 },
    { category_id: 1, indicator_name: '白蛋白', indicator_abbr: 'ALB', default_unit: 'g/L', default_ref_min: 40, default_ref_max: 55 },
    { category_id: 1, indicator_name: '总蛋白', indicator_abbr: 'TP', default_unit: 'g/L', default_ref_min: 65, default_ref_max: 85 },
    { category_id: 1, indicator_name: '白球比', indicator_abbr: 'A/G', default_unit: '', default_ref_min: 1.2, default_ref_max: 2.4 },
    
    { category_id: 2, indicator_name: '尿素', indicator_abbr: 'UREA', default_unit: 'mmol/L', default_ref_min: 2.9, default_ref_max: 8.2 },
    { category_id: 2, indicator_name: '肌酐', indicator_abbr: 'CREA', default_unit: 'μmol/L', default_ref_min: 44, default_ref_max: 133 },
    { category_id: 2, indicator_name: '尿酸', indicator_abbr: 'UA', default_unit: 'μmol/L', default_ref_min: 150, default_ref_max: 420 },
    { category_id: 2, indicator_name: '胱抑素C', indicator_abbr: 'CysC', default_unit: 'mg/L', default_ref_min: 0.51, default_ref_max: 1.09 },
    { category_id: 2, indicator_name: 'β2微球蛋白', indicator_abbr: 'β2-MG', default_unit: 'mg/L', default_ref_min: 1.0, default_ref_max: 3.0 },
    
    { category_id: 3, indicator_name: '白细胞计数', indicator_abbr: 'WBC', default_unit: '10^9/L', default_ref_min: 4.0, default_ref_max: 10.0 },
    { category_id: 3, indicator_name: '红细胞计数', indicator_abbr: 'RBC', default_unit: '10^12/L', default_ref_min: 4.0, default_ref_max: 5.5 },
    { category_id: 3, indicator_name: '血红蛋白', indicator_abbr: 'Hb', indicator_aliases: JSON.stringify(['HGB']), default_unit: 'g/L', default_ref_min: 120, default_ref_max: 160 },
    { category_id: 3, indicator_name: '血小板计数', indicator_abbr: 'PLT', default_unit: '10^9/L', default_ref_min: 100, default_ref_max: 300 },
    { category_id: 3, indicator_name: '红细胞压积', indicator_abbr: 'HCT', default_unit: '%', default_ref_min: 37, default_ref_max: 50 },
    { category_id: 3, indicator_name: '平均红细胞体积', indicator_abbr: 'MCV', default_unit: 'fL', default_ref_min: 80, default_ref_max: 100 },
    { category_id: 3, indicator_name: '平均红细胞血红蛋白含量', indicator_abbr: 'MCH', default_unit: 'pg', default_ref_min: 27, default_ref_max: 34 },
    { category_id: 3, indicator_name: '平均红细胞血红蛋白浓度', indicator_abbr: 'MCHC', default_unit: 'g/L', default_ref_min: 320, default_ref_max: 360 },
    { category_id: 3, indicator_name: '中性粒细胞百分比', indicator_abbr: 'NEUT%', default_unit: '%', default_ref_min: 50, default_ref_max: 70 },
    { category_id: 3, indicator_name: '淋巴细胞百分比', indicator_abbr: 'LYMPH%', default_unit: '%', default_ref_min: 20, default_ref_max: 40 },
    
    { category_id: 4, indicator_name: '空腹血糖', indicator_abbr: 'FBG', indicator_aliases: JSON.stringify(['GLU']), default_unit: 'mmol/L', default_ref_min: 3.9, default_ref_max: 6.1 },
    { category_id: 4, indicator_name: '餐后2小时血糖', indicator_abbr: '2hPG', default_unit: 'mmol/L', default_ref_min: 3.9, default_ref_max: 7.8 },
    { category_id: 4, indicator_name: '糖化血红蛋白', indicator_abbr: 'HbA1c', default_unit: '%', default_ref_min: 4.0, default_ref_max: 6.0 },
    
    { category_id: 5, indicator_name: '总胆固醇', indicator_abbr: 'TC', default_unit: 'mmol/L', default_ref_min: 3.0, default_ref_max: 5.2 },
    { category_id: 5, indicator_name: '甘油三酯', indicator_abbr: 'TG', default_unit: 'mmol/L', default_ref_min: 0.4, default_ref_max: 1.7 },
    { category_id: 5, indicator_name: '高密度脂蛋白胆固醇', indicator_abbr: 'HDL-C', default_unit: 'mmol/L', default_ref_min: 1.0, default_ref_max: 1.9 },
    { category_id: 5, indicator_name: '低密度脂蛋白胆固醇', indicator_abbr: 'LDL-C', default_unit: 'mmol/L', default_ref_min: 0, default_ref_max: 3.4 },
    
    { category_id: 6, indicator_name: '钾', indicator_abbr: 'K', default_unit: 'mmol/L', default_ref_min: 3.5, default_ref_max: 5.5 },
    { category_id: 6, indicator_name: '钠', indicator_abbr: 'Na', default_unit: 'mmol/L', default_ref_min: 135, default_ref_max: 145 },
    { category_id: 6, indicator_name: '氯', indicator_abbr: 'Cl', default_unit: 'mmol/L', default_ref_min: 96, default_ref_max: 106 },
    { category_id: 6, indicator_name: '钙', indicator_abbr: 'Ca', default_unit: 'mmol/L', default_ref_min: 2.1, default_ref_max: 2.6 },
    { category_id: 6, indicator_name: '磷', indicator_abbr: 'P', default_unit: 'mmol/L', default_ref_min: 0.8, default_ref_max: 1.6 },
    { category_id: 6, indicator_name: '镁', indicator_abbr: 'Mg', default_unit: 'mmol/L', default_ref_min: 0.7, default_ref_max: 1.1 },
    
    { category_id: 7, indicator_name: '促甲状腺激素', indicator_abbr: 'TSH', default_unit: 'mIU/L', default_ref_min: 0.27, default_ref_max: 4.2 },
    { category_id: 7, indicator_name: '游离三碘甲状腺原氨酸', indicator_abbr: 'FT3', default_unit: 'pmol/L', default_ref_min: 3.1, default_ref_max: 6.8 },
    { category_id: 7, indicator_name: '游离甲状腺素', indicator_abbr: 'FT4', default_unit: 'pmol/L', default_ref_min: 12.0, default_ref_max: 22.0 },
    { category_id: 7, indicator_name: '三碘甲状腺原氨酸', indicator_abbr: 'T3', default_unit: 'nmol/L', default_ref_min: 1.3, default_ref_max: 3.1 },
    { category_id: 7, indicator_name: '甲状腺素', indicator_abbr: 'T4', default_unit: 'nmol/L', default_ref_min: 66, default_ref_max: 181 },
    
    { category_id: 8, indicator_name: '甲胎蛋白', indicator_abbr: 'AFP', default_unit: 'ng/mL', default_ref_min: 0, default_ref_max: 20 },
    { category_id: 8, indicator_name: '癌胚抗原', indicator_abbr: 'CEA', default_unit: 'ng/mL', default_ref_min: 0, default_ref_max: 5 },
    { category_id: 8, indicator_name: '糖类抗原19-9', indicator_abbr: 'CA19-9', default_unit: 'U/mL', default_ref_min: 0, default_ref_max: 37 },
    { category_id: 8, indicator_name: '糖类抗原125', indicator_abbr: 'CA125', default_unit: 'U/mL', default_ref_min: 0, default_ref_max: 35 },
    { category_id: 8, indicator_name: '前列腺特异性抗原', indicator_abbr: 'PSA', default_unit: 'ng/mL', default_ref_min: 0, default_ref_max: 4 },
    
    { category_id: 9, indicator_name: '肌酸激酶', indicator_abbr: 'CK', default_unit: 'U/L', default_ref_min: 25, default_ref_max: 200 },
    { category_id: 9, indicator_name: '肌酸激酶同工酶', indicator_abbr: 'CK-MB', default_unit: 'U/L', default_ref_min: 0, default_ref_max: 25 },
    { category_id: 9, indicator_name: '乳酸脱氢酶', indicator_abbr: 'LDH', default_unit: 'U/L', default_ref_min: 120, default_ref_max: 250 },
    { category_id: 9, indicator_name: 'α-羟丁酸脱氢酶', indicator_abbr: 'α-HBDH', default_unit: 'U/L', default_ref_min: 72, default_ref_max: 182 }
  ];
  
  for (const mapping of mappings) {
    await IndicatorMapping.create(mapping);
  }
  
  console.log('默认数据初始化完成');
};

module.exports = {
  sequelize,
  User,
  Person,
  Report,
  Indicator,
  IndicatorCategory,
  IndicatorMapping,
  syncDatabase,
  initDefaultData
};
