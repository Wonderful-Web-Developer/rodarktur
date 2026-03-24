const express = require('express');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

// Все маршруты защищены и доступны только админу
router.use(auth, adminOnly);

// Получить всех пользователей
router.get('/', userController.getAll);

// Создать нового пользователя
router.post('/', userController.create);

// Обновить пользователя
router.put('/:id', userController.update);

// Удалить пользователя
router.delete('/:id', userController.delete);

// Обновить роль пользователя
router.put('/:userId/role', userController.updateRole);

// Обновить кредитный лимит пользователя (только для B2B)
router.put('/:userId/credit-limit', userController.updateCreditLimit);

router.get('/:id', userController.getById);

module.exports = router;