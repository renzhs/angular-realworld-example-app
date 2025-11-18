const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sequelize = require('./config/database');
const userRoutes = require('./routes/userRoutes');
const articleRoutes = require('./routes/articleRoutes');

const app = express();

// 中间件
app.use(cors());
app.use(bodyParser.json());

// 路由
app.use('/api', userRoutes);
app.use('/api', articleRoutes);

// 测试路由
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

module.exports = app;