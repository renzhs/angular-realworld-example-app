const app = require('./app');
const sequelize = require('./config/database');
const User = require('./models/User');
const Article = require('./models/Article');
const Comment = require('./models/Comment');
const Tag = require('./models/Tag');
const Follow = require('./models/Follow');
const Favorite = require('./models/Favorite');

const PORT = process.env.PORT || 3000;

// 同步数据库模型
sequelize.sync()
  .then(() => {
    console.log('Database models synchronized');
    
    // 创建默认用户
    return User.findOrCreate({
      where: { email: 'renzhisen@126.com' },
      defaults: {
        username: 'renzhisen',
        password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' // password: 12345678
      }
    });
  })
  .then(() => {
    // 启动服务器
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Error syncing database:', error);
  });