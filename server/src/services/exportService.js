const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const { Report, Indicator, Person, IndicatorCategory } = require('../models');
const path = require('path');
const fs = require('fs');

const exportReportToPDF = async (reportId, userId) => {
  const report = await Report.findOne({
    where: { id: reportId, user_id: userId, status: 1 },
    include: [
      {
        model: Person,
        as: 'person'
      },
      {
        model: Indicator,
        as: 'indicators',
        include: [{
          model: IndicatorCategory,
          as: 'category'
        }]
      }
    ]
  });
  
  if (!report) {
    throw new Error('报告不存在');
  }
  
  const doc = new PDFDocument({ 
    size: 'A4',
    margins: { top: 50, bottom: 50, left: 50, right: 50 }
  });
  
  const chunks = [];
  
  return new Promise((resolve, reject) => {
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    
    doc.font(path.join(__dirname, '../fonts/simsun.ttc'));
    
    doc.fontSize(20).text('健康检测报告', { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(12);
    doc.text(`受检人：${report.person.name}`);
    doc.text(`检测日期：${report.exam_date}`);
    doc.text(`检测机构：${report.exam_org || '未知'}`);
    doc.text(`报告类型：${report.report_type === 'daily' ? '日常检查' : '病程检查'}`);
    
    if (report.report_type === 'disease') {
      doc.text(`疾病名称：${report.disease_name || ''}`);
      doc.text(`病程阶段：${report.disease_stage || ''}`);
    }
    
    doc.moveDown();
    doc.fontSize(14).text('检测指标', { underline: true });
    doc.moveDown();
    
    const groupedIndicators = {};
    report.indicators.forEach(ind => {
      const categoryName = ind.category ? ind.category.category_name : '其他';
      if (!groupedIndicators[categoryName]) {
        groupedIndicators[categoryName] = [];
      }
      groupedIndicators[categoryName].push(ind);
    });
    
    Object.entries(groupedIndicators).forEach(([categoryName, indicators]) => {
      doc.fontSize(12).text(`【${categoryName}】`, { bold: true });
      doc.moveDown(0.5);
      
      indicators.forEach(ind => {
        const statusText = ind.status === 'high' ? '↑偏高' : 
                          ind.status === 'low' ? '↓偏低' : '正常';
        const statusColor = ind.is_abnormal ? 'red' : 'black';
        
        doc.fontSize(10);
        doc.text(`${ind.indicator_name}（${ind.indicator_abbr || '-'}）：${ind.indicator_value} ${ind.indicator_unit || ''}`);
        doc.text(`  参考范围：${ind.ref_range_text || '-'}  状态：${statusText}`, { color: statusColor });
        doc.moveDown(0.3);
      });
      
      doc.moveDown(0.5);
    });
    
    doc.moveDown();
    doc.fontSize(8).text('本报告仅供参考，医疗建议请咨询专业医生', { align: 'center', color: 'gray' });
    
    doc.end();
  });
};

const exportIndicatorsToExcel = async (userId, options = {}) => {
  const { person_id, start_date, end_date, category_id } = options;
  
  const { Op } = require('sequelize');
  const where = { is_abnormal: true };
  
  if (person_id) {
    where.person_id = person_id;
  }
  
  const indicators = await Indicator.findAll({
    where,
    include: [
      {
        model: Report,
        as: 'report',
        where: { 
          user_id: userId, 
          status: 1,
          ...(start_date && end_date ? { exam_date: { [Op.between]: [start_date, end_date] } } : {})
        }
      },
      {
        model: Person,
        as: 'person',
        attributes: ['id', 'name']
      },
      {
        model: IndicatorCategory,
        as: 'category',
        attributes: ['id', 'category_name'],
        ...(category_id ? { where: { id: category_id } } : {})
      }
    ],
    order: [['exam_date', 'DESC']]
  });
  
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('健康指标');
  
  worksheet.columns = [
    { header: '受检人', key: 'person_name', width: 12 },
    { header: '检测日期', key: 'exam_date', width: 15 },
    { header: '指标分类', key: 'category_name', width: 12 },
    { header: '指标名称', key: 'indicator_name', width: 20 },
    { header: '指标缩写', key: 'indicator_abbr', width: 10 },
    { header: '检测值', key: 'indicator_value', width: 12 },
    { header: '单位', key: 'indicator_unit', width: 10 },
    { header: '参考范围', key: 'ref_range_text', width: 15 },
    { header: '状态', key: 'status', width: 10 },
    { header: '检测机构', key: 'exam_org', width: 25 }
  ];
  
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };
  
  indicators.forEach(ind => {
    const row = worksheet.addRow({
      person_name: ind.person ? ind.person.name : '-',
      exam_date: ind.exam_date,
      category_name: ind.category ? ind.category.category_name : '其他',
      indicator_name: ind.indicator_name,
      indicator_abbr: ind.indicator_abbr || '-',
      indicator_value: ind.indicator_value,
      indicator_unit: ind.indicator_unit || '-',
      ref_range_text: ind.ref_range_text || '-',
      status: ind.status === 'high' ? '偏高' : ind.status === 'low' ? '偏低' : '正常',
      exam_org: ind.report ? ind.report.exam_org : '-'
    });
    
    if (ind.is_abnormal) {
      row.getCell('status').fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFF0000' }
      };
      row.getCell('status').font = { color: { argb: 'FFFFFFFF' } };
    }
  });
  
  return workbook.xlsx.writeBuffer();
};

const exportTrendToExcel = async (userId, options = {}) => {
  const { person_id, indicator_name, start_date, end_date } = options;
  
  if (!indicator_name) {
    throw new Error('指标名称不能为空');
  }
  
  const { Op } = require('sequelize');
  const where = {
    indicator_name: { [Op.like]: `%${indicator_name}%` }
  };
  
  if (person_id) {
    where.person_id = person_id;
  }
  
  if (start_date && end_date) {
    where.exam_date = { [Op.between]: [start_date, end_date] };
  }
  
  const indicators = await Indicator.findAll({
    where,
    include: [
      {
        model: Report,
        as: 'report',
        where: { user_id: userId, status: 1 }
      },
      {
        model: Person,
        as: 'person',
        attributes: ['id', 'name']
      }
    ],
    order: [['exam_date', 'ASC']]
  });
  
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('指标趋势');
  
  worksheet.columns = [
    { header: '检测日期', key: 'exam_date', width: 15 },
    { header: '受检人', key: 'person_name', width: 12 },
    { header: '指标名称', key: 'indicator_name', width: 20 },
    { header: '检测值', key: 'indicator_value', width: 12 },
    { header: '单位', key: 'indicator_unit', width: 10 },
    { header: '参考范围', key: 'ref_range_text', width: 15 },
    { header: '状态', key: 'status', width: 10 },
    { header: '检测机构', key: 'exam_org', width: 25 }
  ];
  
  worksheet.getRow(1).font = { bold: true };
  
  indicators.forEach(ind => {
    worksheet.addRow({
      exam_date: ind.exam_date,
      person_name: ind.person ? ind.person.name : '-',
      indicator_name: ind.indicator_name,
      indicator_value: ind.indicator_value,
      indicator_unit: ind.indicator_unit || '-',
      ref_range_text: ind.ref_range_text || '-',
      status: ind.status === 'high' ? '偏高↑' : ind.status === 'low' ? '偏低↓' : '正常',
      exam_org: ind.report ? ind.report.exam_org : '-'
    });
  });
  
  const chartSheet = workbook.addWorksheet('趋势图表');
  chartSheet.addRow(['检测日期', '检测值']);
  indicators.forEach(ind => {
    chartSheet.addRow([ind.exam_date, parseFloat(ind.indicator_value) || 0]);
  });
  
  return workbook.xlsx.writeBuffer();
};

module.exports = {
  exportReportToPDF,
  exportIndicatorsToExcel,
  exportTrendToExcel
};
