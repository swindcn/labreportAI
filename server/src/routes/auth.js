const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { generateToken, authMiddleware } = require('../middleware/auth');

router.post('/login', async (req, res) => {
  try {
    const { openid, nickname, avatar_url } = req.body;
    
    if (!openid) {
      return res.status(400).json({
        code: 400,
        message: 'openid不能为空'
      });
    }
    
    let user = await User.findOne({ where: { openid } });
    
    if (!user) {
      user = await User.create({
        openid,
        nickname: nickname || '微信用户',
        avatar_url,
        last_login_at: new Date()
      });
    } else {
      await user.update({
        nickname: nickname || user.nickname,
        avatar_url: avatar_url || user.avatar_url,
        last_login_at: new Date()
      });
    }
    
    const token = generateToken(user);
    
    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          nickname: user.nickname,
          avatar_url: user.avatar_url,
          phone: user.phone
        }
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({
      code: 500,
      message: '登录失败'
    });
  }
});

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    res.json({
      code: 200,
      data: {
        id: req.user.id,
        nickname: req.user.nickname,
        avatar_url: req.user.avatar_url,
        phone: req.user.phone,
        created_at: req.user.created_at
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取用户信息失败'
    });
  }
});

router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { nickname, avatar_url, phone } = req.body;
    
    await req.user.update({
      nickname: nickname || req.user.nickname,
      avatar_url: avatar_url || req.user.avatar_url,
      phone: phone || req.user.phone
    });
    
    res.json({
      code: 200,
      message: '更新成功',
      data: {
        id: req.user.id,
        nickname: req.user.nickname,
        avatar_url: req.user.avatar_url,
        phone: req.user.phone
      }
    });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({
      code: 500,
      message: '更新用户信息失败'
    });
  }
});

router.delete('/account', authMiddleware, async (req, res) => {
  try {
    await req.user.destroy();
    
    res.json({
      code: 200,
      message: '账号已注销'
    });
  } catch (error) {
    console.error('注销账号错误:', error);
    res.status(500).json({
      code: 500,
      message: '注销账号失败'
    });
  }
});

module.exports = router;
