const Article = require('../models/Article');
const User = require('../models/User');
const Favorite = require('../models/Favorite');

// 创建文章
exports.createArticle = async (req, res) => {
  try {
    const { title, description, body, tagList } = req.body.article;

    // 生成slug
    const slug = title.toLowerCase().replace(/\s+/g, '-');

    // 创建文章
    const article = await Article.create({
      slug,
      title,
      description,
      body,
      tagList,
      authorId: req.userId
    });

    res.status(201).json({ article });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 获取文章
exports.getArticle = async (req, res) => {
  try {
    const article = await Article.findOne({ where: { slug: req.params.slug } });

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    res.status(200).json({ article });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 更新文章
exports.updateArticle = async (req, res) => {
  try {
    const article = await Article.findOne({ where: { slug: req.params.slug } });

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    // 检查是否为文章作者
    if (article.authorId !== req.userId) {
      return res.status(403).json({ message: 'Permission denied' });
    }

    // 更新文章
    const updatedArticle = await article.update({
      title: req.body.article.title || article.title,
      description: req.body.article.description || article.description,
      body: req.body.article.body || article.body,
      tagList: req.body.article.tagList || article.tagList
    });

    res.status(200).json({ article: updatedArticle });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 删除文章
exports.deleteArticle = async (req, res) => {
  try {
    const article = await Article.findOne({ where: { slug: req.params.slug } });

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    // 检查是否为文章作者
    if (article.authorId !== req.userId) {
      return res.status(403).json({ message: 'Permission denied' });
    }

    await article.destroy();

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 获取文章列表
exports.getArticles = async (req, res) => {
  try {
    const { author, tag, favorited, limit, offset } = req.query;

    const whereClause = {};
    const include = [];

    // 按作者过滤
    if (author) {
      const user = await User.findOne({ where: { username: author } });
      if (user) {
        whereClause.authorId = user.id;
      } else {
        return res.status(200).json({ articles: [], articlesCount: 0 });
      }
    }

    // 按标签过滤
    if (tag) {
      whereClause.tagList = { [sequelize.Sequelize.Op.contains]: [tag] };
    }

    // 按收藏过滤
    if (favorited) {
      const user = await User.findOne({ where: { username: favorited } });
      if (user) {
        const favorites = await Favorite.findAll({ where: { userId: user.id } });
        const articleIds = favorites.map(fav => fav.articleId);
        whereClause.id = { [sequelize.Sequelize.Op.in]: articleIds };
      } else {
        return res.status(200).json({ articles: [], articlesCount: 0 });
      }
    }

    const { count, rows } = await Article.findAndCountAll({
      where: whereClause,
      include,
      limit: limit || 10,
      offset: offset || 0,
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({ articles: rows, articlesCount: count });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 获取关注的文章
exports.getFeed = async (req, res) => {
  try {
    const { limit, offset } = req.query;

    // 这里需要实现关注的文章逻辑，暂时返回所有文章
    const { count, rows } = await Article.findAndCountAll({
      limit: limit || 10,
      offset: offset || 0,
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({ articles: rows, articlesCount: count });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 收藏文章
exports.favoriteArticle = async (req, res) => {
  try {
    const article = await Article.findOne({ where: { slug: req.params.slug } });

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    // 检查是否已经收藏
    const existingFavorite = await Favorite.findOne({ where: { userId: req.userId, articleId: article.id } });
    if (existingFavorite) {
      return res.status(200).json({ article });
    }

    // 创建收藏记录
    await Favorite.create({ userId: req.userId, articleId: article.id });

    res.status(200).json({ article });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 取消收藏文章
exports.unfavoriteArticle = async (req, res) => {
  try {
    const article = await Article.findOne({ where: { slug: req.params.slug } });

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    // 检查是否已经收藏
    const existingFavorite = await Favorite.findOne({ where: { userId: req.userId, articleId: article.id } });
    if (!existingFavorite) {
      return res.status(200).json({ article });
    }

    // 删除收藏记录
    await existingFavorite.destroy();

    res.status(200).json({ article });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};