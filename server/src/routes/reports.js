const express = require('express');
const router = express.Router();
const { Report, Indicator, Person, IndicatorCategory, sequelize } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { Op } = require('sequelize');

router.get('/', authMiddleware, async (req, res) => {
  try {
    const { 
      person_id, 
      report_type, 
      start_date, 
      end_date, 
      page = 1, 
      pageSize = 10 
    } = req.query;
    
    const where = { 
      user_id: req.userId,
      status: 1
    };
    
    if (person_id) {
      where.person_id = person_id;
    }
    
    if (report_type) {
      where.report_type = report_type;
    }
    
    if (start_date && end_date) {
      where.exam_date = {
        [Op.between]: [start_date, end_date]
      };
    }
    
    const offset = (parseInt(page) - 1) * parseInt(pageSize);
    
    const { count, rows } = await Report.findAndCountAll({
      where,
      include: [
        {
          model: Person,
          as: 'person',
          attributes: ['id', 'name', 'gender', 'relationship']
        },
        {
          model: Indicator,
          as: 'indicators',
          attributes: ['id', 'indicator_name', 'indicator_value', 'status', 'is_abnormal']
        }
      ],
      order: [['exam_date', 'DESC'], ['created_at', 'DESC']],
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
    console.error('获取报告列表错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取报告列表失败'
    });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const report = await Report.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId,
        status: 1
      },
      include: [
        {
          model: Person,
          as: 'person',
          attributes: ['id', 'name', 'gender', 'birth_date', 'relationship']
        },
        {
          model: Indicator,
          as: 'indicators',
          include: [
            {
              model: IndicatorCategory,
              as: 'category',
              attributes: ['id', 'category_name', 'category_code']
            }
          ],
          order: [['sort_order', 'ASC']]
        }
      ]
    });
    
    if (!report) {
      return res.status(404).json({
        code: 404,
        message: '报告不存在'
      });
    }
    
    res.json({
      code: 200,
      data: report
    });
  } catch (error) {
    console.error('获取报告详情错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取报告详情失败'
    });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      person_id,
      report_no,
      report_type,
      exam_date,
      exam_org,
      exam_dept,
      disease_name,
      hospitalization_date,
      disease_stage,
      report_images,
      report_file_url,
      remark,
      indicators
    } = req.body;
    
    if (!person_id || !exam_date) {
      await transaction.rollback();
      return res.status(400).json({
        code: 400,
        message: '受检人和检测日期不能为空'
      });
    }
    
    const person = await Person.findOne({
      where: { id: person_id, user_id: req.userId, status: 1 },
      transaction
    });
    
    if (!person) {
      await transaction.rollback();
      return res.status(400).json({
        code: 400,
        message: '受检人不存在'
      });
    }
    
    const report = await Report.create({
      user_id: req.userId,
      person_id,
      report_no,
      report_type: report_type || 'daily',
      exam_date,
      exam_org,
      exam_dept,
      disease_name,
      hospitalization_date,
      disease_stage,
      report_images: report_images ? JSON.stringify(report_images) : null,
      report_file_url,
      ocr_status: indicators ? 2 : 0,
      remark,
      status: 1
    }, { transaction });
    
    if (indicators && indicators.length > 0) {
      const indicatorData = indicators.map((ind, index) => ({
        report_id: report.id,
        person_id,
        category_id: ind.category_id,
        indicator_name: ind.indicator_name,
        indicator_abbr: ind.indicator_abbr,
        indicator_value: ind.indicator_value,
        indicator_unit: ind.indicator_unit,
        ref_min: ind.ref_min,
        ref_max: ind.ref_max,
        ref_range_text: ind.ref_range_text,
        status: ind.status || 'normal',
        is_abnormal: ind.is_abnormal || false,
        exam_date,
        sort_order: index
      }));
      
      await Indicator.bulkCreate(indicatorData, { transaction });
    }
    
    await transaction.commit();
    
    res.json({
      code: 200,
      message: '报告添加成功',
      data: { id: report.id }
    });
  } catch (error) {
    await transaction.rollback();
    console.error('添加报告错误:', error);
    res.status(500).json({
      code: 500,
      message: '添加报告失败'
    });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      person_id,
      report_no,
      report_type,
      exam_date,
      exam_org,
      exam_dept,
      disease_name,
      hospitalization_date,
      disease_stage,
      report_images,
      report_file_url,
      remark,
      indicators
    } = req.body;
    
    const report = await Report.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId,
        status: 1
      },
      transaction
    });
    
    if (!report) {
      await transaction.rollback();
      return res.status(404).json({
        code: 404,
        message: '报告不存在'
      });
    }
    
    await report.update({
      person_id: person_id || report.person_id,
      report_no: report_no || report.report_no,
      report_type: report_type || report.report_type,
      exam_date: exam_date || report.exam_date,
      exam_org: exam_org || report.exam_org,
      exam_dept: exam_dept || report.exam_dept,
      disease_name,
      hospitalization_date,
      disease_stage,
      report_images: report_images ? JSON.stringify(report_images) : report.report_images,
      report_file_url: report_file_url || report.report_file_url,
      remark: remark || report.remark
    }, { transaction });
    
    if (indicators && indicators.length > 0) {
      await Indicator.destroy({
        where: { report_id: report.id },
        transaction
      });
      
      const indicatorData = indicators.map((ind, index) => ({
        report_id: report.id,
        person_id: report.person_id,
        category_id: ind.category_id,
        indicator_name: ind.indicator_name,
        indicator_abbr: ind.indicator_abbr,
        indicator_value: ind.indicator_value,
        indicator_unit: ind.indicator_unit,
        ref_min: ind.ref_min,
        ref_max: ind.ref_max,
        ref_range_text: ind.ref_range_text,
        status: ind.status || 'normal',
        is_abnormal: ind.is_abnormal || false,
        exam_date: report.exam_date,
        sort_order: index
      }));
      
      await Indicator.bulkCreate(indicatorData, { transaction });
    }
    
    await transaction.commit();
    
    res.json({
      code: 200,
      message: '报告更新成功'
    });
  } catch (error) {
    await transaction.rollback();
    console.error('更新报告错误:', error);
    res.status(500).json({
      code: 500,
      message: '更新报告失败'
    });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const report = await Report.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId,
        status: 1
      },
      transaction
    });
    
    if (!report) {
      await transaction.rollback();
      return res.status(404).json({
        code: 404,
        message: '报告不存在'
      });
    }
    
    await report.update({ status: 0 }, { transaction });
    
    await Indicator.destroy({
      where: { report_id: report.id },
      transaction
    });
    
    await transaction.commit();
    
    res.json({
      code: 200,
      message: '报告删除成功'
    });
  } catch (error) {
    await transaction.rollback();
    console.error('删除报告错误:', error);
    res.status(500).json({
      code: 500,
      message: '删除报告失败'
    });
  }
});

router.get('/statistics/overview', authMiddleware, async (req, res) => {
  try {
    const { person_id } = req.query;
    
    const where = { 
      user_id: req.userId,
      status: 1
    };
    
    if (person_id) {
      where.person_id = person_id;
    }
    
    const totalReports = await Report.count({ where });
    
    const abnormalIndicators = await Indicator.count({
      where: { is_abnormal: true },
      include: [{
        model: Report,
        as: 'report',
        where: { ...where, status: 1 },
        attributes: []
      }]
    });
    
    const categoryStats = await Indicator.findAll({
      attributes: [
        'category_id',
        [sequelize.fn('COUNT', sequelize.col('Indicator.id')), 'count'],
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN is_abnormal = 1 THEN 1 ELSE 0 END')), 'abnormal_count']
      ],
      include: [{
        model: Report,
        as: 'report',
        where: { ...where, status: 1 },
        attributes: []
      }, {
        model: IndicatorCategory,
        as: 'category',
        attributes: ['id', 'category_name', 'category_code']
      }],
      group: ['category_id', 'category.id'],
      raw: true
    });
    
    res.json({
      code: 200,
      data: {
        totalReports,
        abnormalIndicators,
        categoryStats
      }
    });
  } catch (error) {
    console.error('获取统计概览错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取统计概览失败'
    });
  }
});

module.exports = router;
