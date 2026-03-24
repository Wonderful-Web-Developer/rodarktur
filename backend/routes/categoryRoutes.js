const express = require('express');
const categoryController = require('../controllers/categoryController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', categoryController.getAllCategories);
router.post('/', auth, admin, upload.single('image'), categoryController.createCategory);
router.put('/:id', auth, admin, upload.single('image'), categoryController.updateCategory);
router.delete('/:id', auth, admin, categoryController.deleteCategory);

module.exports = router;