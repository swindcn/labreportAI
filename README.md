# 康检 - 健康检测指标智能管理小程序

一款面向普通用户、住院患者的轻量化小程序，通过AI识别检测报告，实现检测指标的智能分类、异常提示、趋势追踪，以及检查类型（日常/病程）的差异化管理。

## 功能特性

### 1. 健康数据记录与趋势分析
- 拍照上传/文件上传检测报告（支持JPG/PNG/PDF）
- AI OCR识别自动提取检测项目、结果、参考范围
- 指标高低判断与异常提示
- 可视化趋势图表展示指标随时间变化

### 2. 健康指标智能分类
- 10大分类：肝功能、肾功能、血常规、血糖、血脂、电解质、甲状腺功能、肿瘤标志物、心肌酶谱、尿常规
- 50+常见指标预设分类与参考范围
- 指标分类查询功能

### 3. 检查类型区分
- 日常检查/病程检查标记
- 病程信息记录（住院时间、诊断信息等）
- 按检查类型筛选查看

### 4. 多受检人管理
- 添加/编辑/删除受检人
- 设置默认受检人
- 受检人信息管理

### 5. 数据导出
- 支持导出为PDF格式
- 支持导出为Excel格式

## 项目结构

```
kangjian/
├── server/                    # 后端服务
│   ├── src/
│   │   ├── config/           # 配置文件
│   │   ├── middleware/       # 中间件
│   │   ├── models/           # 数据模型
│   │   ├── routes/           # API路由
│   │   ├── services/         # 服务层
│   │   └── app.js            # 应用入口
│   └── package.json
│
└── miniprogram/              # 小程序前端
    └── miniprogram/
        ├── pages/            # 页面
        ├── app.js            # 应用入口
        ├── app.json          # 应用配置
        └── app.wxss          # 全局样式
```

## 技术栈

### 后端
- Node.js + Express
- MySQL + Sequelize ORM
- JWT 认证
- 腾讯云 OCR API

### 前端
- 微信小程序原生开发
- Canvas 图表绑制

## 快速开始

### 后端服务

```bash
cd server
npm install
cp .env.example .env
# 配置数据库和腾讯云OCR密钥
npm run dev
```

### 小程序

1. 使用微信开发者工具打开 `miniprogram` 目录
2. 修改 `project.config.json` 中的 `appid`
3. 修改 `app.js` 中的 `apiBaseUrl` 为后端服务地址
4. 编译运行

## 环境要求

- Node.js 16+
- MySQL 5.7+
- 微信开发者工具

## 配置说明

在 `server/.env` 文件中配置以下环境变量：

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=kangjian
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
TENCENT_SECRET_ID=your_tencent_secret_id
TENCENT_SECRET_KEY=your_tencent_secret_key
```

## 注意事项

- 本工具仅用于指标记录，医疗建议请咨询专业医生
- AI识别结果仅供参考，请核对后保存

## License

MIT
