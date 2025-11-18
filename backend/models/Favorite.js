const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Article = require('./Article');

const Favorite = sequelize.define('Favorite', {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  articleId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Article,
      key: 'id'
    }
  }
}, {
  tableName: 'favorites',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['userId', 'articleId']
    }
  ]
});

User.belongsToMany(Article, {
  as: 'Favorites',
  through: Favorite,
  foreignKey: 'userId',
  otherKey: 'articleId'
});

Article.belongsToMany(User, {
  as: 'FavoritedBy',
  through: Favorite,
  foreignKey: 'articleId',
  otherKey: 'userId'
});

module.exports = Favorite;