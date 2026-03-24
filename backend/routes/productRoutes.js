const express = require('express');
const productController = require('../controllers/productController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

router.post('/', auth, admin, upload.array('images', 5), productController.createProduct);
router.put('/:id', auth, admin, upload.array('images', 5), productController.updateProduct);
router.delete('/:id', auth, admin, productController.deleteProduct);

module.exports = router;