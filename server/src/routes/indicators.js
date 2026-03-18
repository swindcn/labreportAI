const express = require('express');
const router = express.Router();
const { Indicator, Report, IndicatorCategory, IndicatorMapping, sequelize } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { Op } = require('sequelize');

router.get('/trend', authMiddleware, async (req, res) => {
  try {
    const { person_id, indicator_name, start_date, end_date } = req.query;
    
    if (!indicator_name) {
      return res.status(400).json({
        code: 400,
        message: '指标名称不能为空'
      });
    }
    
    const where = {
      indicator_name: { [Op.like]: `%${indicator_name}%` }
    };
    
    if (person_id) {
      where.person_id = person_id;
    }
    
    if (start_date && end_date) {
      where.exam_date = {
        [Op.between]: [start_date, end_date]
      };
    }
    
    const indicators = await Indicator.findAll({
      where,
      include: [{
        model: Report,
        as: 'report',
        where: { user_id: req.userId, status: 1 },
        attributes: ['id', 'exam_date', 'exam_org', 'report_type']
      }],
      order: [['exam_date', 'ASC']]
    });
    
    res.json({
      code: 200,
      data: indicators
    });
  } catch (error) {
    console.error('获取指标趋势错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取指标趋势失败'
    });
  }
});

router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { person_id, indicator_name, page = 1, pageSize = 20 } = req.query;
    
    if (!indicator_name) {
      return res.status(400).json({
        code: 400,
        message: '指标名称不能为空'
      });
    }
    
    const where = {
      indicator_name: { [Op.like]: `%${indicator_name}%` }
    };
    
    if (person_id) {
      where.person_id = person_id;
    }
    
    const offset = (parseInt(page) - 1) * parseInt(pageSize);
    
    const { count, rows } = await Indicator.findAndCountAll({
      where,
      include: [{
        model: Report,
        as: 'report',
        where: { user_id: req.userId, status: 1 },
        attributes: ['id', 'exam_date', 'exam_org', 'report_type']
      }],
      order: [['exam_date', 'DESC']],
      limit: parseInt(pageSize),
      offset
    });
    
    res.json({
      code: 200,
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取指标历史错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取指标历史失败'
    });
  }
});

router.get('/abnormal', authMiddleware, async (req, res) => {
  try {
    const { person_id, page = 1, pageSize = 20 } = req.query;
    
    const where = { is_abnormal: true };
    
    if (person_id) {
      where.person_id = person_id;
    }
    
    const offset = (parseInt(page) - 1) * parseInt(pageSize);
    
    const { count, rows } = await Indicator.findAndCountAll({
      where,
      include: [{
        model: Report,
        as: 'report',
        where: { user_id: req.userId, status: 1 },
        attributes: ['id', 'exam_date', 'exam_org', 'report_type']
      }, {
        model: IndicatorCategory,
        as: 'category',
        attributes: ['id', 'category_name', 'category_code']
      }],
      order: [['exam_date', 'DESC']],
      limit: parseInt(pageSize),
      offset
    });
    
    res.json({
      code: 200,
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取异常指标错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取异常指标失败'
    });
  }
});

router.get('/mapping', authMiddleware, async (req, res) => {
  try {
    const { category_id } = req.query;
    
    const where = { status: 1 };
    
    if (category_id) {
      where.category_id = category_id;
    }
    
    const mappings = await IndicatorMapping.findAll({
      where,
      include: [{
        model: IndicatorCategory,
        as: 'category',
        attributes: ['id', 'category_name', 'category_code']
      }],
      order: [['sort_order', 'ASC']]
    });
    
    res.json({
      code: 200,
      data: mappings
    });
  } catch (error) {
    console.error('获取指标映射错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取指标映射失败'
    });
  }
});

router.post('/classify', authMiddleware, async (req, res) => {
  try {
    const { indicator_name, indicator_abbr } = req.body;
    
    if (!indicator_name && !indicator_abbr) {
      return res.status(400).json({
        code: 400,
        message: '指标名称或缩写不能为空'
      });
    }
    
    const where = { status: 1 };
    
    if (indicator_abbr) {
      where.indicator_abbr = indicator_abbr;
    } else {
      where[Op.or] = [
        { indicator_name: { [Op.like]: `%${indicator_name}%` } },
        { indicator_abbr: { [Op.like]: `%${indicator_name}%` } }
      ];
    }
    
    const mapping = await IndicatorMapping.findOne({
      where,
      include: [{
        model: IndicatorCategory,
        as: 'category',
        attributes: ['id', 'category_name', 'category_code']
      }]
    });
    
    if (mapping) {
      res.json({
        code: 200,
        data: {
          category_id: mapping.category_id,
          category: mapping.category,
          indicator_name: mapping.indicator_name,
          indicator_abbr: mapping.indicator_abbr,
          default_unit: mapping.default_unit,
          default_ref_min: mapping.default_ref_min,
          default_ref_max: mapping.default_ref_max,
          description: mapping.description,
          abnormal_tips: mapping.abnormal_tips
        }
      });
    } else {
      res.json({
        code: 200,
        data: null,
        message: '未找到匹配的指标分类'
      });
    }
  } catch (error) {
    console.error('指标分类错误:', error);
    res.status(500).json({
      code: 500,
      message: '指标分类失败'
    });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { indicator_value, ref_min, ref_max, ref_range_text, status, remark } = req.body;
    
    const indicator = await Indicator.findOne({
      where: { id: req.params.id },
      include: [{
        model: Report,
        as: 'report',
        where: { user_id: req.userId, status: 1 }
      }]
    });
    
    if (!indicator) {
      return res.status(404).json({
        code: 404,
        message: '指标不存在'
      });
    }
    
    let newStatus = status;
    let isAbnormal = false;
    
    if (indicator_value !== undefined && (ref_min !== undefined || ref_max !== undefined)) {
      const value = parseFloat(indicator_value);
      const min = ref_min !== undefined ? parseFloat(ref_min) : indicator.ref_min;
      const max = ref_max !== undefined ? parseFloat(ref_max) : indicator.ref_max;
      
      if (!isNaN(value)) {
        if (!isNaN(min) && value < min) {
          newStatus = 'low';
          isAbnormal = true;
        } else if (!isNaN(max) && value > max) {
          newStatus = 'high';
          isAbnormal = true;
        } else {
          newStatus = 'normal';
          isAbnormal = false;
        }
      }
    }
    
    await indicator.update({
      indicator_value: indicator_value || indicator.indicator_value,
      ref_min: ref_min !== undefined ? ref_min : indicator.ref_min,
      ref_max: ref_max !== undefined ? ref_max : indicator.ref_max,
      ref_range_text: ref_range_text || indicator.ref_range_text,
      status: newStatus,
      is_abnormal: isAbnormal,
      remark: remark !== undefined ? remark : indicator.remark
    });
    
    res.json({
      code: 200,
      message: '指标更新成功',
      data: indicator
    });
  } catch (error) {
    console.error('更新指标错误:', error);
    res.status(500).json({
      code: 500,
      message: '更新指标失败'
    });
  }
});

module.exports = router;
