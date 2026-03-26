const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const verifyCaptcha = require('../middleware/verifyCaptcha');

const router = express.Router();

router.post(
  '/register',
  verifyCaptcha,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('phone').optional().isMobilePhone(),
  ],
  authController.register
);

router.post(
  '/login',
  verifyCaptcha,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  authController.login
);

router.get('/me', auth, authController.getMe);

// Новые маршруты
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail(),
], authController.forgotPassword);
router.post('/reset-password', [
  body('token').notEmpty(),
  body('newPassword').isLength({ min: 6 }),
], authController.resetPassword);
router.post('/resend-verification', [
  body('email').isEmail().normalizeEmail(),
], authController.resendVerification);

module.exports = router;