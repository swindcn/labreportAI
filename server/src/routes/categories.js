const express = require('express');
const router = express.Router();
const { IndicatorCategory, IndicatorMapping } = require('../models');

router.get('/', async (req, res) => {
  try {
    const categories = await IndicatorCategory.findAll({
      where: { status: 1 },
      order: [['sort_order', 'ASC']]
    });
    
    res.json({
      code: 200,
      data: categories
    });
  } catch (error) {
    console.error('获取指标分类错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取指标分类失败'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const category = await IndicatorCategory.findOne({
      where: { 
        id: req.params.id,
        status: 1
      },
      include: [{
        model: IndicatorMapping,
        as: 'mappings',
        where: { status: 1 },
        required: false,
        order: [['sort_order', 'ASC']]
      }]
    });
    
    if (!category) {
      return res.status(404).json({
        code: 404,
        message: '分类不存在'
      });
    }
    
    res.json({
      code: 200,
      data: category
    });
  } catch (error) {
    console.error('获取分类详情错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取分类详情失败'
    });
  }
});

router.get('/:id/indicators', async (req, res) => {
  try {
    const indicators = await IndicatorMapping.findAll({
      where: {
        category_id: req.params.id,
        status: 1
      },
      order: [['sort_order', 'ASC']]
    });
    
    res.json({
      code: 200,
      data: indicators
    });
  } catch (error) {
    console.error('获取分类指标错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取分类指标失败'
    });
  }
});

module.exports = router;
