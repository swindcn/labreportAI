const tencentcloud = require('tencentcloud-sdk-nodejs-ocr');
const { IndicatorMapping, IndicatorCategory } = require('../models');

const OcrClient = tencentcloud.ocr.v20181119.Client;

const clientConfig = {
  credential: {
    secretId: process.env.TENCENT_SECRET_ID,
    secretKey: process.env.TENCENT_SECRET_KEY,
  },
  region: 'ap-guangzhou',
  profile: {
    httpProfile: {
      endpoint: 'ocr.tencentcloudapi.com',
    },
  },
};

const client = new OcrClient(clientConfig);

const recognizeMedicalReport = async (imageUrl) => {
  try {
    const response = await client.GeneralAccurateOCR({
      ImageUrl: imageUrl,
    });
    
    const textDetections = response.TextDetections || [];
    return parseMedicalReport(textDetections);
  } catch (error) {
    console.error('OCR识别错误:', error);
    throw error;
  }
};

const recognizeMedicalReportBase64 = async (imageBase64) => {
  try {
    const response = await client.GeneralAccurateOCR({
      ImageBase64: imageBase64,
    });
    
    const textDetections = response.TextDetections || [];
    return parseMedicalReport(textDetections);
  } catch (error) {
    console.error('OCR识别错误:', error);
    throw error;
  }
};

const parseMedicalReport = (textDetections) => {
  const lines = textDetections.map(item => item.DetectedText);
  
  const result = {
    reportInfo: {
      examDate: null,
      examOrg: null,
      reportNo: null
    },
    indicators: []
  };
  
  const datePattern = /(\d{4}[-/年]\d{1,2}[-/月]\d{1,2}日?)/;
  for (const line of lines) {
    const dateMatch = line.match(datePattern);
    if (dateMatch && !result.reportInfo.examDate) {
      result.reportInfo.examDate = dateMatch[1]
        .replace(/年/, '-')
        .replace(/月/, '-')
        .replace(/日/, '');
    }
    
    if (line.includes('医院') || line.includes('体检中心') || line.includes('检验')) {
      if (!result.reportInfo.examOrg) {
        result.reportInfo.examOrg = line.trim();
      }
    }
    
    if (line.includes('报告编号') || line.includes('样本编号')) {
      const noMatch = line.match(/[:：]?\s*(\S+)/);
      if (noMatch) {
        result.reportInfo.reportNo = noMatch[1];
      }
    }
  }
  
  const indicatorPattern = /^([^\d\s]{2,20})\s+([\d.]+)\s*([^\d\s]{0,10})?\s*(\d+\.?\d*)?\s*[-~至]\s*(\d+\.?\d*)?\s*([^\d\s]{0,10})?/;
  const indicatorPattern2 = /^([^\d\s]{2,20})\s+([\d.]+)\s*([^\d\s]{0,10})?\s*[(（]?(\d+\.?\d*)?\s*[-~至]\s*(\d+\.?\d*)?\s*[)）]?/;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    let match = line.match(indicatorPattern);
    if (!match) {
      match = line.match(indicatorPattern2);
    }
    
    if (match) {
      const indicatorName = match[1].trim();
      const indicatorValue = match[2];
      const indicatorUnit = match[3] || '';
      const refMin = match[4] || null;
      const refMax = match[5] || null;
      const refUnit = match[6] || indicatorUnit;
      
      if (indicatorName && indicatorValue && !isNaN(parseFloat(indicatorValue))) {
        result.indicators.push({
          indicator_name: indicatorName,
          indicator_value: indicatorValue,
          indicator_unit: indicatorUnit.trim(),
          ref_min: refMin ? parseFloat(refMin) : null,
          ref_max: refMax ? parseFloat(refMax) : null,
          ref_range_text: refMin && refMax ? `${refMin}-${refMax}` : ''
        });
      }
    }
  }
  
  return result;
};

const classifyIndicator = async (indicatorName, indicatorAbbr = null) => {
  try {
    let mapping = null;
    
    if (indicatorAbbr) {
      mapping = await IndicatorMapping.findOne({
        where: { indicator_abbr: indicatorAbbr, status: 1 },
        include: [{
          model: IndicatorCategory,
          as: 'category'
        }]
      });
    }
    
    if (!mapping) {
      mapping = await IndicatorMapping.findOne({
        where: { indicator_name: indicatorName, status: 1 },
        include: [{
          model: IndicatorCategory,
          as: 'category'
        }]
      });
    }
    
    if (!mapping) {
      const { Op } = require('sequelize');
      mapping = await IndicatorMapping.findOne({
        where: {
          indicator_name: { [Op.like]: `%${indicatorName}%` },
          status: 1
        },
        include: [{
          model: IndicatorCategory,
          as: 'category'
        }]
      });
    }
    
    return mapping;
  } catch (error) {
    console.error('指标分类错误:', error);
    return null;
  }
};

const analyzeIndicatorStatus = (value, refMin, refMax) => {
  const numValue = parseFloat(value);
  
  if (isNaN(numValue)) {
    return { status: 'normal', is_abnormal: false };
  }
  
  const min = refMin ? parseFloat(refMin) : null;
  const max = refMax ? parseFloat(refMax) : null;
  
  if (min !== null && numValue < min) {
    return { status: 'low', is_abnormal: true };
  }
  
  if (max !== null && numValue > max) {
    return { status: 'high', is_abnormal: true };
  }
  
  return { status: 'normal', is_abnormal: false };
};

const processOCRResult = async (ocrResult) => {
  const processedIndicators = [];
  
  for (const indicator of ocrResult.indicators) {
    const mapping = await classifyIndicator(indicator.indicator_name, indicator.indicator_abbr);
    
    const refMin = indicator.ref_min || (mapping ? mapping.default_ref_min : null);
    const refMax = indicator.ref_max || (mapping ? mapping.default_ref_max : null);
    const unit = indicator.indicator_unit || (mapping ? mapping.default_unit : '');
    
    const { status, is_abnormal } = analyzeIndicatorStatus(
      indicator.indicator_value,
      refMin,
      refMax
    );
    
    processedIndicators.push({
      indicator_name: indicator.indicator_name,
      indicator_abbr: mapping ? mapping.indicator_abbr : indicator.indicator_abbr,
      indicator_value: indicator.indicator_value,
      indicator_unit: unit,
      ref_min: refMin,
      ref_max: refMax,
      ref_range_text: indicator.ref_range_text || (refMin && refMax ? `${refMin}-${refMax}` : ''),
      category_id: mapping ? mapping.category_id : null,
      status,
      is_abnormal
    });
  }
  
  return {
    reportInfo: ocrResult.reportInfo,
    indicators: processedIndicators
  };
};

module.exports = {
  recognizeMedicalReport,
  recognizeMedicalReportBase64,
  parseMedicalReport,
  classifyIndicator,
  analyzeIndicatorStatus,
  processOCRResult
};
