const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Article = require('./Article');

const Comment = sequelize.define('Comment', {
  body: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  tableName: 'comments',
  timestamps: true
});

Comment.belongsTo(User, { as: 'author' });
Comment.belongsTo(Article, { as: 'article' });

module.exports = Comment;