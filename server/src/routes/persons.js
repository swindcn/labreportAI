const express = require('express');
const router = express.Router();
const { Person } = require('../models');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, async (req, res) => {
  try {
    const persons = await Person.findAll({
      where: { 
        user_id: req.userId,
        status: 1
      },
      order: [['is_default', 'DESC'], ['created_at', 'DESC']]
    });
    
    res.json({
      code: 200,
      data: persons
    });
  } catch (error) {
    console.error('获取受检人列表错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取受检人列表失败'
    });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const person = await Person.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId,
        status: 1
      }
    });
    
    if (!person) {
      return res.status(404).json({
        code: 404,
        message: '受检人不存在'
      });
    }
    
    res.json({
      code: 200,
      data: person
    });
  } catch (error) {
    console.error('获取受检人详情错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取受检人详情失败'
    });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, gender, birth_date, id_card, phone, relationship, is_default } = req.body;
    
    if (!name) {
      return res.status(400).json({
        code: 400,
        message: '受检人姓名不能为空'
      });
    }
    
    if (is_default) {
      await Person.update(
        { is_default: false },
        { where: { user_id: req.userId } }
      );
    }
    
    const person = await Person.create({
      user_id: req.userId,
      name,
      gender,
      birth_date,
      id_card,
      phone,
      relationship,
      is_default: is_default || false
    });
    
    res.json({
      code: 200,
      message: '添加成功',
      data: person
    });
  } catch (error) {
    console.error('添加受检人错误:', error);
    res.status(500).json({
      code: 500,
      message: '添加受检人失败'
    });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, gender, birth_date, id_card, phone, relationship, is_default } = req.body;
    
    const person = await Person.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId,
        status: 1
      }
    });
    
    if (!person) {
      return res.status(404).json({
        code: 404,
        message: '受检人不存在'
      });
    }
    
    if (is_default) {
      await Person.update(
        { is_default: false },
        { where: { user_id: req.userId } }
      );
    }
    
    await person.update({
      name: name || person.name,
      gender: gender !== undefined ? gender : person.gender,
      birth_date: birth_date || person.birth_date,
      id_card: id_card || person.id_card,
      phone: phone || person.phone,
      relationship: relationship || person.relationship,
      is_default: is_default !== undefined ? is_default : person.is_default
    });
    
    res.json({
      code: 200,
      message: '更新成功',
      data: person
    });
  } catch (error) {
    console.error('更新受检人错误:', error);
    res.status(500).json({
      code: 500,
      message: '更新受检人失败'
    });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const person = await Person.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId,
        status: 1
      }
    });
    
    if (!person) {
      return res.status(404).json({
        code: 404,
        message: '受检人不存在'
      });
    }
    
    await person.update({ status: 0 });
    
    res.json({
      code: 200,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除受检人错误:', error);
    res.status(500).json({
      code: 500,
      message: '删除受检人失败'
    });
  }
});

router.put('/:id/default', authMiddleware, async (req, res) => {
  try {
    const person = await Person.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId,
        status: 1
      }
    });
    
    if (!person) {
      return res.status(404).json({
        code: 404,
        message: '受检人不存在'
      });
    }
    
    await Person.update(
      { is_default: false },
      { where: { user_id: req.userId } }
    );
    
    await person.update({ is_default: true });
    
    res.json({
      code: 200,
      message: '设置默认受检人成功'
    });
  } catch (error) {
    console.error('设置默认受检人错误:', error);
    res.status(500).json({
      code: 500,
      message: '设置默认受检人失败'
    });
  }
});

module.exports = router;
