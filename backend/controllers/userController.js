const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const jwtConfig = require('../config/jwt');

// 注册用户
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body.user;

    // 检查邮箱是否已存在
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(422).json({ message: 'Email already exists' });
    }

    // 检查用户名是否已存在
    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      return res.status(422).json({ message: 'Username already exists' });
    }

    // 哈希密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await User.create({
      username,
      email,
      password: hashedPassword
    });

    // 生成JWT令牌
    const token = jwt.sign({ id: user.id }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });

    // 返回用户信息和令牌
    res.status(201).json({
      user: {
        email: user.email,
        token,
        username: user.username,
        bio: user.bio,
        image: user.image
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 登录用户
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body.user;

    // 查找用户
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 生成JWT令牌
    const token = jwt.sign({ id: user.id }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });

    // 返回用户信息和令牌
    res.status(200).json({
      user: {
        email: user.email,
        token,
        username: user.username,
        bio: user.bio,
        image: user.image
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 获取当前用户
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 更新用户信息
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 更新用户信息
    const updatedUser = await user.update({
      email: req.body.user.email || user.email,
      username: req.body.user.username || user.username,
      bio: req.body.user.bio || user.bio,
      image: req.body.user.image || user.image
    });

    // 生成新的JWT令牌
    const token = jwt.sign({ id: updatedUser.id }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });

    res.status(200).json({
      user: {
        email: updatedUser.email,
        token,
        username: updatedUser.username,
        bio: updatedUser.bio,
        image: updatedUser.image
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 获取用户信息
exports.getUser = async (req, res) => {
  try {
    const user = await User.findOne({ where: { username: req.params.username } });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};