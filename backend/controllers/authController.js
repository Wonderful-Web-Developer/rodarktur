const userModel = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const crypto = require('crypto');
const mailer = require('../utils/mailer');

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, phone, password, first_name, last_name, company_name, role } = req.body;
  try {
    const existing = await userModel.findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
    }

    const newUser = await userModel.createUser({ email, phone, password, first_name, last_name, company_name, role });
    
    // Для администраторов и менеджеров не требуется подтверждение email
    if (role === 'admin' || role === 'manager') {
      const token = jwt.sign({ id: newUser.id, role: newUser.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({ user: newUser, token });
    }

    // Для обычных пользователей (customer, b2b) генерируем токен верификации
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 часа
    await userModel.setVerificationToken(newUser.id, verificationToken, tokenExpires);

    await mailer.sendVerificationEmail(newUser.email, verificationToken);

    res.status(201).json({
      message: 'Регистрация успешна. На указанный email отправлено письмо для подтверждения.',
      requiresVerification: true,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;
  try {
    const user = await userModel.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }

    // Проверка подтверждения email для обычных пользователей
    if ((user.role === 'customer' || user.role === 'b2b') && !user.email_verified) {
      return res.status(403).json({ 
        message: 'Аккаунт не подтверждён. Проверьте вашу почту и перейдите по ссылке из письма.',
        requiresVerification: true,
      });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        first_name: user.first_name,
        last_name: user.last_name,
        company_name: user.company_name,
        role: user.role,
        credit_limit: user.credit_limit,
        email_verified: user.email_verified,
      },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await userModel.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Подтверждение email
exports.verifyEmail = async (req, res) => {
  const { token } = req.params;
  try {
    console.log('[DEBUG] verifyEmail called with token:', token);
    const user = await userModel.findUserByVerificationToken(token);
    console.log('[DEBUG] User found:', user ? user.id : 'none');
    if (!user) {
      return res.status(400).json({ message: 'Недействительная или просроченная ссылка подтверждения' });
    }

    await userModel.verifyEmail(user.id);
    res.json({ message: 'Email успешно подтверждён. Теперь вы можете войти в систему.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Запрос на сброс пароля
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await userModel.findUserByEmail(email);
    if (!user) {
      // Не раскрываем существование пользователя
      return res.json({ message: 'Если пользователь с таким email существует, вы получите письмо с инструкциями.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const tokenExpires = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 час
    await userModel.setResetToken(user.id, resetToken, tokenExpires);

    await mailer.sendPasswordResetEmail(user.email, resetToken);
    res.json({ message: 'Если пользователь с таким email существует, вы получите письмо с инструкциями.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Сброс пароля
exports.resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;
  try {
    const user = await userModel.findUserByResetToken(token);
    if (!user) {
      return res.status(400).json({ message: 'Недействительная или просроченная ссылка для сброса пароля' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await userModel.updatePassword(user.id, hashedPassword);

    res.json({ message: 'Пароль успешно изменён. Теперь вы можете войти с новым паролем.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Повторная отправка письма для подтверждения (опционально)
exports.resendVerification = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await userModel.findUserByEmail(email);
    if (!user || user.email_verified) {
      return res.status(400).json({ message: 'Невозможно отправить письмо' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await userModel.setVerificationToken(user.id, verificationToken, tokenExpires);

    await mailer.sendVerificationEmail(user.email, verificationToken);
    res.json({ message: 'Письмо отправлено повторно' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};