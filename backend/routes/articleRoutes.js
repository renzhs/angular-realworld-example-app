const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const authMiddleware = require('../config/auth');

// 创建文章
router.post('/articles', authMiddleware, articleController.createArticle);

// 获取文章列表
router.get('/articles', articleController.getArticles);

// 获取关注的文章
router.get('/articles/feed', authMiddleware, articleController.getFeed);

// 获取文章
router.get('/articles/:slug', articleController.getArticle);

// 更新文章
router.put('/articles/:slug', authMiddleware, articleController.updateArticle);

// 删除文章
router.delete('/articles/:slug', authMiddleware, articleController.deleteArticle);

// 收藏文章
router.post('/articles/:slug/favorite', authMiddleware, articleController.favoriteArticle);

// 取消收藏文章
router.delete('/articles/:slug/favorite', authMiddleware, articleController.unfavoriteArticle);

module.exports = router;